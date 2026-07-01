import prisma from '../config/prisma.js';

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

export const getPotentialMatches = async (req, res) => {
  try {
    const currentUser = await prisma.user.findUnique({
      where: { id: req.userId },
      include: {
        sentLikes: { select: { toId: true } },
        receivedLikes: { select: { fromId: true } },
        matches1: { select: { user2Id: true } },
        matches2: { select: { user1Id: true } },
        blocks1: { select: { blockedId: true } },
        blocks2: { select: { blockerId: true } }
      }
    });

    if (!currentUser) return res.status(404).json({ error: 'User not found' });

    const excludeIds = new Set([
      currentUser.id,
      ...currentUser.sentLikes.map(l => l.toId),
      ...currentUser.matches1.map(m => m.user2Id),
      ...currentUser.matches2.map(m => m.user1Id),
      ...currentUser.blocks1.map(b => b.blockedId),
      ...currentUser.blocks2.map(b => b.blockerId)
    ]);

    const potentialMatches = await prisma.user.findMany({
      where: {
        id: { notIn: Array.from(excludeIds) },
        gender: currentUser.interestedIn === 'everyone' ? { not: currentUser.gender } : currentUser.interestedIn,
        age: { gte: currentUser.age - 10, lte: currentUser.age + 10 }
      },
      select: {
        id: true, name: true, age: true, bio: true, photos: true,
        interests: true, location: true, lastActive: true
      }
    });

    const matchesWithDistance = potentialMatches
      .map(user => {
        const distance = calculateDistance(
          currentUser.location.lat, currentUser.location.lng,
          user.location.lat, user.location.lng
        );
        return { ...user, distance };
      })
      .filter(user => user.distance <= 50)
      .sort((a, b) => a.distance - b.distance);

    res.json(matchesWithDistance);
  } catch (error) {
    console.error('Get potential matches error:', error);
    res.status(500).json({ error: 'Failed to get matches' });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { name, age, bio, gender, interestedIn, location, interests } = req.body;
    const user = await prisma.user.update({
      where: { id: req.userId },
      data: { name, age, bio, gender, interestedIn, location, interests }
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

export const uploadPhoto = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const photoUrl = '/uploads/' + req.file.filename;
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    const updatedPhotos = [...user.photos, photoUrl];
    await prisma.user.update({
      where: { id: req.userId },
      data: { photos: updatedPhotos }
    });
    res.json({ photoUrl, photos: updatedPhotos });
  } catch (error) {
    res.status(500).json({ error: 'Failed to upload photo' });
  }
};

export const deletePhoto = async (req, res) => {
  try {
    const { photoUrl } = req.body;
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    const updatedPhotos = user.photos.filter(p => p !== photoUrl);
    await prisma.user.update({
      where: { id: req.userId },
      data: { photos: updatedPhotos }
    });
    res.json({ photos: updatedPhotos });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete photo' });
  }
};