import jwt from 'jsonwebtoken';

export const setupSocketHandlers = (io, prisma) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('Authentication error'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.userId;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log('User connected: ' + socket.userId);
    socket.join(socket.userId);

    socket.on('join-match', async (matchId) => {
      try {
        const match = await prisma.match.findUnique({ where: { id: matchId } });
        if (match && (match.user1Id === socket.userId || match.user2Id === socket.userId)) {
          socket.join('match-' + matchId);
        }
      } catch (error) {
        console.error('Join match error:', error);
      }
    });

    socket.on('send-message', async (data) => {
      try {
        const { matchId, content } = data;
        const match = await prisma.match.findUnique({ where: { id: matchId } });
        if (!match || (match.user1Id !== socket.userId && match.user2Id !== socket.userId)) return;

        const receiverId = match.user1Id === socket.userId ? match.user2Id : match.user1Id;
        const message = await prisma.message.create({
          data: { matchId, senderId: socket.userId, receiverId, content },
          include: { sender: { select: { id: true, name: true, photos: true } } }
        });

        io.to('match-' + matchId).emit('new-message', message);
        io.to(receiverId).emit('notification', { type: 'new-message', matchId, message });
      } catch (error) {
        console.error('Send message error:', error);
      }
    });

    socket.on('typing', (data) => {
      const { matchId, isTyping } = data;
      socket.to('match-' + matchId).emit('user-typing', {
        userId: socket.userId, matchId, isTyping
      });
    });

    socket.on('disconnect', () => {
      console.log('User disconnected: ' + socket.userId);
    });
  });
};