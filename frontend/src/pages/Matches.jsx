import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';
import './Matches.css';

export default function Matches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try { const res = await api.get('/matches'); setMatches(res.data); }
      catch (err) { console.error(err); }
      finally { setLoading(false); }
    })();
  }, []);

  return (
    <div className="matches-container">
      <header className="matches-header">
        <h2>Your Matches</h2>
        <p>{matches.length} connections</p>
      </header>
      <div className="matches-grid">
        {loading ? (
          <div className="loading-state"><div className="loader"></div></div>
        ) : matches.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">💫</div>
            <h3>No matches yet</h3>
            <p>Keep swiping to find your match!</p>
            <button className="refresh-btn" onClick={() => navigate('/')}>Start Swiping</button>
          </div>
        ) : (
          matches.map(m => (
            <div key={m.matchId} className="match-card" onClick={() => navigate(`/chat/${m.matchId}`)}>
              <img src={m.user.photos?.[0] || `https://picsum.photos/300/400?random=${m.user.id}`} alt={m.user.name} />
              <div className="match-card-info">
                <h4>{m.user.name}, {m.user.age}</h4>
                <p>Say hello 👋</p>
              </div>
            </div>
          ))
        )}
      </div>
      <Navbar />
    </div>
  );
}