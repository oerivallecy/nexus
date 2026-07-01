import prisma from '../config/prisma.js';

export const getConversations = async (req, res) => {
  try {
    const matches = await prisma.match.findMany({
      where: { OR: [{ user1Id: req.userId }, { user2Id: req.userId }] },
      include: {
        user1: { select: { id: true, name: true, photos: true } },
        user2: { select: { id: true, name: true, photos: true } },
        messages: { orderBy: { createdAt: 'desc' }, take: 1 }
      },
      orderBy: { createdAt: 'desc' }
    });

    const conversations = matches.map(match => {
      const otherUser = match.user1Id === req.userId ? match.user2 : match.user1;
      const lastMessage = match.messages[0];
      return {
        matchId: match.id,
        user: otherUser,
        lastMessage: lastMessage ? {
          content: lastMessage.content,
          createdAt: lastMessage.createdAt,
          isFromMe: lastMessage.senderId === req.userId
        } : null
      };
    });

    res.json(conversations);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get conversations' });
  }
};

export const getMessages = async (req, res) => {
  try {
    const { matchId } = req.params;
    const match = await prisma.match.findUnique({ where: { id: matchId } });

    if (!match || (match.user1Id !== req.userId && match.user2Id !== req.userId)) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const messages = await prisma.message.findMany({
      where: { matchId },
      orderBy: { createdAt: 'asc' }
    });

    await prisma.message.updateMany({
      where: { matchId, receiverId: req.userId, read: false },
      data: { read: true }
    });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get messages' });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { matchId, content } = req.body;
    const senderId = req.userId;
    const match = await prisma.match.findUnique({ where: { id: matchId } });

    if (!match || (match.user1Id !== senderId && match.user2Id !== senderId)) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const receiverId = match.user1Id === senderId ? match.user2Id : match.user1Id;
    const message = await prisma.message.create({
      data: { matchId, senderId, receiverId, content }
    });
    res.json(message);
  } catch (error) {
    res.status(500).json({ error: 'Failed to send message' });
  }
};