import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { socketService } from '../services/socket';
import Navbar from '../components/Navbar';
import './Chat.css';

export default function Chat() {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [currentMatch, setCurrentMatch] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadConversations();
    const handleNewMessage = (message) => { if (message.matchId === matchId) setMessages(prev => [...prev, message]); };
    const handleTyping = (data) => { if (data.matchId === matchId) setTyping(data.isTyping); };
    socketService.on('new-message', handleNewMessage);
    socketService.on('user-typing', handleTyping);
    return () => { socketService.off('new-message', handleNewMessage); socketService.off('user-typing', handleTyping); };
  }, [matchId]);

  useEffect(() => { if (matchId) { loadMessages(); socketService.joinMatch(matchId); } }, [matchId]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const loadConversations = async () => {
    try { const res = await api.get('/messages/conversations'); setConversations(res.data); } catch (err) { console.error(err); }
  };

  const loadMessages = async () => {
    try {
      const res = await api.get(`/messages/${matchId}`);
      setMessages(res.data);
      const convs = await api.get('/messages/conversations');
      const conv = convs.data.find(c => c.matchId === matchId);
      if (conv) setCurrentMatch(conv.user);
    } catch (err) { console.error(err); }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    socketService.sendMessage(matchId, newMessage);
    setNewMessage('');
    socketService.sendTyping(matchId, false);
  };

  const handleTyping = () => {
    socketService.sendTyping(matchId, true);
    setTimeout(() => socketService.sendTyping(matchId, false), 2000);
  };

  if (!matchId) {
    return (
      <div className="chat-container">
        <header className="chat-header"><h2>Messages</h2></header>
        <div className="conversation-list">
          {conversations.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">💬</div>
              <h3>No conversations yet</h3>
              <p>Match with someone to start chatting!</p>
              <button className="refresh-btn" onClick={() => navigate('/')}>Start Swiping</button>
            </div>
          ) : (
            conversations.map(conv => (
              <div key={conv.matchId} className="conversation-item" onClick={() => navigate(`/chat/${conv.matchId}`)}>
                <img src={conv.user.photos?.[0] || `https://picsum.photos/100?random=${conv.user.id}`} alt={conv.user.name} className="conv-avatar" />
                <div className="conv-info">
                  <div className="conv-header">
                    <h4>{conv.user.name}</h4>
                    {conv.lastMessage && <span className="conv-time">{new Date(conv.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>}
                  </div>
                  <p className="conv-preview">{conv.lastMessage ? (conv.lastMessage.isFromMe ? 'You: ' : '') + conv.lastMessage.content : 'Say hello! 👋'}</p>
                </div>
              </div>
            ))
          )}
        </div>
        <Navbar />
      </div>
    );
  }

  return (
    <div className="chat-container">
      <header className="chat-header detail">
        <button className="back-btn" onClick={() => navigate('/chat')}>←</button>
        {currentMatch && (
          <>
            <img src={currentMatch.photos?.[0] || `https://picsum.photos/100?random=${currentMatch.id}`} alt={currentMatch.name} className="chat-avatar" />
            <div className="chat-user-info">
              <h3>{currentMatch.name}</h3>
              <p>{typing ? 'typing...' : 'online'}</p>
            </div>
          </>
        )}
      </header>
      <div className="messages-area">
        {messages.map(msg => (
          <div key={msg.id} className={`message ${msg.senderId === currentMatch?.id ? 'received' : 'sent'}`}>
            <div className="message-bubble">{msg.content}</div>
            <span className="message-time">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <form className="message-input" onSubmit={handleSend}>
        <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} onKeyUp={handleTyping} placeholder="Type a message..." />
        <button type="submit" disabled={!newMessage.trim()}>➤</button>
      </form>
    </div>
  );
}