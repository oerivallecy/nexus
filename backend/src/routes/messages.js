import express from 'express';
import { getConversations, getMessages, sendMessage } from '../controllers/messageController.js';
import { authenticate } from '../middleware/auth.js';
const router = express.Router();
router.get('/conversations', authenticate, getConversations);
router.get('/:matchId', authenticate, getMessages);
router.post('/', authenticate, sendMessage);
export default router;