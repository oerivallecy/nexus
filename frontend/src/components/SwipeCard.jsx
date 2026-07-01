import { useState, useRef } from 'react';
import './SwipeCard.css';

export default function SwipeCard({ profile, onSwipe, isBackground }) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const startPos = useRef({ x: 0, y: 0 });
  const threshold = 120;

  const handleStart = (e) => {
    if (isBackground) return;
    setIsDragging(true);
    const point = e.touches ? e.touches[0] : e;
    startPos.current = { x: point.clientX, y: point.clientY };
  };

  const handleMove = (e) => {
    if (!isDragging || isBackground) return;
    const point = e.touches ? e.touches[0] : e;
    setPosition({ x: point.clientX - startPos.current.x, y: (point.clientY - startPos.current.y) * 0.3 });
  };

  const handleEnd = () => {
    if (!isDragging || isBackground) return;
    setIsDragging(false);
    if (position.x > threshold) triggerSwipe('right');
    else if (position.x < -threshold) triggerSwipe('left');
    else setPosition({ x: 0, y: 0 });
  };

  const triggerSwipe = (direction) => {
    const xOut = direction === 'right' ? window.innerWidth : -window.innerWidth;
    setPosition({ x: xOut, y: 0 });
    setTimeout(() => onSwipe(direction), 300);
  };

  const rotation = position.x * 0.1;
  const likeOpacity = Math.max(0, position.x / threshold);
  const nopeOpacity = Math.max(0, -position.x / threshold);
  const photo = profile.photos?.[0] || `https://picsum.photos/400/600?random=${profile.id}`;

  return (
    <div
      className={`swipe-card ${isBackground ? 'background' : ''}`}
      style={{
        transform: isBackground ? 'scale(0.95) translateY(15px)' : `translateX(${position.x}px) translateY(${position.y}px) rotate(${rotation}deg)`,
        transition: isDragging ? 'none' : 'transform 0.3s ease'
      }}
      onMouseDown={handleStart} onTouchStart={handleStart}
      onMouseMove={handleMove} onTouchMove={handleMove}
      onMouseUp={handleEnd} onTouchEnd={handleEnd} onMouseLeave={handleEnd}
    >
      <img src={photo} alt={profile.name} draggable="false" />
      <div className="swipe-label label-like" style={{ opacity: likeOpacity }}>LIKE</div>
      <div className="swipe-label label-nope" style={{ opacity: nopeOpacity }}>NOPE</div>
      <div className="card-info">
        <h2>{profile.name}, <span>{profile.age}</span></h2>
        {profile.distance && <div className="distance">{Math.round(profile.distance)} km away</div>}
        {profile.bio && <p>{profile.bio}</p>}
        {profile.interests?.length > 0 && (
          <div className="tags">{profile.interests.slice(0, 4).map(t => <span key={t} className="tag">{t}</span>)}</div>
        )}
      </div>
    </div>
  );
}