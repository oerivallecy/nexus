import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import validator from 'validator';
import prisma from '../config/prisma.js';

export const register = async (req, res) => {
  try {
    const { email, password, name, age, gender, interestedIn, location, bio, interests } = req.body;

    if (!validator.isEmail(email)) return res.status(400).json({ error: 'Invalid email' });
    if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
    if (age < 18) return res.status(400).json({ error: 'You must be 18 or older' });

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ error: 'Email already registered' });

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email, password: hashedPassword, name, age, gender, interestedIn,
        location: location || { lat: 0, lng: 0, city: 'Unknown' },
        bio: bio || '', interests: interests || []
      }
    });

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      token,
      user: {
        id: user.id, email: user.email, name: user.name, age: user.age,
        bio: user.bio, gender: user.gender, interestedIn: user.interestedIn,
        location: user.location, photos: user.photos, interests: user.interests
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) return res.status(401).json({ error: 'Invalid credentials' });

    await prisma.user.update({ where: { id: user.id }, data: { lastActive: new Date() } });

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: {
        id: user.id, email: user.email, name: user.name, age: user.age,
        bio: user.bio, gender: user.gender, interestedIn: user.interestedIn,
        location: user.location, photos: user.photos, interests: user.interests
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true, email: true, name: true, age: true, bio: true,
        gender: true, interestedIn: true, location: true, photos: true,
        interests: true, verified: true, lastActive: true
      }
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get user' });
  }
};