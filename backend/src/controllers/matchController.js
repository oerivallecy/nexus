import prisma from '../config/prisma.js';

export const sendLike = async (req, res) => {
  try {
    const { userId: toId, type = 'like' } = req.body;
    const fromId = req.userId;

    if (fromId === toId) return res.status(400).json({ error: 'Cannot like yourself' });

    const existingLike = await prisma.like.findUnique({
      where: { fromId_toId: { fromId, toId } }
    });
    if (existingLike) return res.status(400).json({ error: 'Already liked this user' });

    const like = await prisma.like.create({ data: { fromId, toId, type } });

    const reverseLike = await prisma.like.findUnique({
      where: { fromId_toId: { fromId: toId, toId: fromId } }
    });

    let isMatch = false;
    let match = null;

    if (reverseLike) {
      match = await prisma.match.create({
        data: { user1Id: fromId, user2Id: toId }
      });
      isMatch = true;
    }

    res.json({ like, isMatch, match });
  } catch (error) {
    console.error('Send like error:', error);
    res.status(500).json({ error: 'Failed to send like' });
  }
};

export const getMatches = async (req, res) => {
  try {
    const matches1 = await prisma.match.findMany({
      where: { user1Id: req.userId },
      include: { user2: { select: { id: true, name: true, age: true, photos: true, lastActive: true } } },
      orderBy: { createdAt: 'desc' }
    });
    const matches2 = await prisma.match.findMany({
      where: { user2Id: req.userId },
      include: { user1: { select: { id: true, name: true, age: true, photos: true, lastActive: true } } },
      orderBy: { createdAt: 'desc' }
    });

    const allMatches = [
      ...matches1.map(m => ({ matchId: m.id, user: m.user2, createdAt: m.createdAt })),
      ...matches2.map(m => ({ matchId: m.id, user: m.user1, createdAt: m.createdAt }))
    ].sort((a, b) => b.createdAt - a.createdAt);

    res.json(allMatches);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get matches' });
  }
};

export const getLikesReceived = async (req, res) => {
  try {
    const likes = await prisma.like.findMany({
      where: { toId: req.userId },
      include: { from: { select: { id: true, name: true, age: true, photos: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(likes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get likes' });
  }
};

export const blockUser = async (req, res) => {
  try {
    const { userId: blockedId } = req.body;
    const blockerId = req.userId;

    await prisma.match.deleteMany({
      where: { OR: [{ user1Id: blockerId, user2Id: blockedId }, { user1Id: blockedId, user2Id: blockerId }] }
    });
    await prisma.like.deleteMany({
      where: { OR: [{ fromId: blockerId, toId: blockedId }, { fromId: blockedId, toId: blockerId }] }
    });

    const block = await prisma.block.create({ data: { blockerId, blockedId } });
    res.json({ block });
  } catch (error) {
    res.status(500).json({ error: 'Failed to block user' });
  }
};

export const reportUser = async (req, res) => {
  try {
    const { userId: reportedId, reason, description } = req.body;
    const report = await prisma.report.create({
      data: { reporterId: req.userId, reportedId, reason, description }
    });
    res.json({ report });
  } catch (error) {
    res.status(500).json({ error: 'Failed to report user' });
  }
};