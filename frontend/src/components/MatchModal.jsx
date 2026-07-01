import { useAuth } from '../context/AuthContext';
import './MatchModal.css';

export default function MatchModal({ match, onClose }) {
  const { user } = useAuth();
  return (
    <div className="match-modal">
      <div className="match-content">
        <h1 className="match-title">NEXUS MATCH!</h1>
        <p className="match-subtitle">You and someone liked each other</p>
        <div className="match-photos">
          <img src={user?.photos?.[0] || 'https://picsum.photos/200?random=me'} alt="You" className="match-photo" />
          <div className="match-heart">💖</div>
          <img src={`https://picsum.photos/200?random=${match?.id}`} alt="Match" className="match-photo" />
        </div>
        <div className="match-actions">
          <button className="match-btn" onClick={() => window.location.href = `/chat/${match?.id}`}>Send a Message</button>
          <button className="match-btn secondary" onClick={onClose}>Keep Swiping</button>
        </div>
      </div>
    </div>
  );
}