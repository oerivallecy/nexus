import { io } from 'socket.io-client';
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

class SocketService {
  constructor() { this.socket = null; this.listeners = {}; }
  connect(token) {
    if (this.socket?.connected) return;
    this.socket = io(SOCKET_URL, { auth: { token }, transports: ['websocket', 'polling'] });
    this.socket.on('connect', () => console.log('Socket connected'));
    this.socket.on('disconnect', () => console.log('Socket disconnected'));
    this.socket.on('new-message', (msg) => this.emit('new-message', msg));
    this.socket.on('notification', (n) => this.emit('notification', n));
    this.socket.on('user-typing', (d) => this.emit('user-typing', d));
  }
  disconnect() { if (this.socket) { this.socket.disconnect(); this.socket = null; } }
  joinMatch(matchId) { this.socket?.emit('join-match', matchId); }
  sendMessage(matchId, content) { this.socket?.emit('send-message', { matchId, content }); }
  sendTyping(matchId, isTyping) { this.socket?.emit('typing', { matchId, isTyping }); }
  on(event, cb) { if (!this.listeners[event]) this.listeners[event] = []; this.listeners[event].push(cb); }
  off(event, cb) { if (!this.listeners[event]) return; this.listeners[event] = this.listeners[event].filter(c => c !== cb); }
  emit(event, data) { if (this.listeners[event]) this.listeners[event].forEach(cb => cb(data)); }
}
export const socketService = new SocketService();