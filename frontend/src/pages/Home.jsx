import { useState, useEffect } from 'react';
import api from '../services/api';
import SwipeCard from '../components/SwipeCard';
import Navbar from '../components/Navbar';
import MatchModal from '../components/MatchModal';
import './Home.css';

export default function Home() {
  const [profiles, setProfiles] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [match, setMatch] = useState(null);

  useEffect(() => { loadProfiles(); }, []);

  const loadProfiles = async () => {
    setLoading(true);
    try { const res = await api.get('/users/potential-matches'); setProfiles(res.data); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleSwipe = async (direction) => {
    const profile = profiles[currentIndex];
    if (!profile) return;
    if (direction === 'right') {
      try {
        const res = await api.post('/matches/like', { userId: profile.id, type: 'like' });
        if (res.data.isMatch) setMatch(res.data.match);
      } catch (err) { console.error(err); }
    }
    setCurrentIndex(prev => prev + 1);
  };

  const handleSuperLike = async () => {
    const profile = profiles[currentIndex];
    if (!profile) return;
    try {
      const res = await api.post('/matches/like', { userId: profile.id, type: 'superlike' });
      if (res.data.isMatch) setMatch(res.data.match);
    } catch (err) { console.error(err); }
    setCurrentIndex(prev => prev + 1);
  };

  const currentProfile = profiles[currentIndex];
  const nextProfile = profiles[currentIndex + 1];

  return (
    <div className="home-container">
      <header className="home-header"><div className="logo">NEXUS</div></header>
      <div className="card-stack">
        {loading ? (
          <div className="loading-state"><div className="loader"></div><p>Finding people near you...</p></div>
        ) : currentProfile ? (
          <>
            {nextProfile && <SwipeCard profile={nextProfile} isBackground />}
            <SwipeCard key={currentProfile.id} profile={currentProfile} onSwipe={handleSwipe} />
          </>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">🎉</div>
            <h3>You've seen everyone!</h3>
            <p>Check back later for new people in your area</p>
            <button className="refresh-btn" onClick={() => { setCurrentIndex(0); loadProfiles(); }}>Refresh</button>
          </div>
        )}
      </div>
      {currentProfile && (
        <div className="actions">
          <button className="action-btn btn-nope" onClick={() => handleSwipe('left')}>✕</button>
          <button className="action-btn btn-super" onClick={handleSuperLike}>⭐</button>
          <button className="action-btn btn-like" onClick={() => handleSwipe('right')}>♥</button>
        </div>
      )}
      <Navbar />
      {match && <MatchModal match={match} onClose={() => setMatch(null)} />}
    </div>
  );
}