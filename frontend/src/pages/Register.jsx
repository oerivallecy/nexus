import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

export default function Register() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState({ email: '', password: '', name: '', age: '', gender: '', interestedIn: '', bio: '', interests: [], location: null });

  const updateData = (field, value) => setData(prev => ({ ...prev, [field]: value }));

  const getLocation = () => {
    if (!navigator.geolocation) return alert('Geolocation not supported');
    navigator.geolocation.getCurrentPosition(async (pos) => {
      setData(prev => ({ ...prev, location: { lat: pos.coords.latitude, lng: pos.coords.longitude, city: 'Your City' } }));
    }, () => alert('Location permission denied'));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await register({ ...data, age: parseInt(data.age), location: data.location || { lat: 0, lng: 0, city: 'Unknown' } });
      navigate('/');
    } catch (err) { setError(err.response?.data?.error || 'Registration failed'); }
    finally { setLoading(false); }
  };

  const interestOptions = ['Travel', 'Music', 'Fitness', 'Food', 'Art', 'Tech', 'Movies', 'Books', 'Gaming', 'Nature', 'Photography', 'Dancing'];
  const toggleInterest = (i) => updateData('interests', data.interests.includes(i) ? data.interests.filter(x => x !== i) : [...data.interests, i]);

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-logo">NEXUS</div>
        <p className="auth-tagline">Create Your Profile</p>
        <div className="step-indicator">
          {[1, 2, 3, 4].map(s => <div key={s} className={`step-dot ${s <= step ? 'active' : ''}`} />)}
        </div>
        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="auth-error">{error}</div>}
          {step === 1 && (
            <>
              <h2>Account Info</h2>
              <div className="form-field"><label>Full Name</label><input type="text" value={data.name} onChange={e => updateData('name', e.target.value)} required /></div>
              <div className="form-field"><label>Email</label><input type="email" value={data.email} onChange={e => updateData('email', e.target.value)} required /></div>
              <div className="form-field"><label>Password (min 6 chars)</label><input type="password" value={data.password} onChange={e => updateData('password', e.target.value)} required minLength={6} /></div>
              <button type="button" className="auth-btn" onClick={() => setStep(2)} disabled={!data.name || !data.email || !data.password}>Continue</button>
            </>
          )}
          {step === 2 && (
            <>
              <h2>About You</h2>
              <div className="form-field"><label>Age (must be 18+)</label><input type="number" value={data.age} onChange={e => updateData('age', e.target.value)} min={18} max={99} required /></div>
              <div className="form-field"><label>I am a</label>
                <select value={data.gender} onChange={e => updateData('gender', e.target.value)} required>
                  <option value="">Select</option><option value="male">Man</option><option value="female">Woman</option><option value="non-binary">Non-binary</option>
                </select>
              </div>
              <div className="form-field"><label>Interested in</label>
                <select value={data.interestedIn} onChange={e => updateData('interestedIn', e.target.value)} required>
                  <option value="">Select</option><option value="male">Men</option><option value="female">Women</option><option value="everyone">Everyone</option>
                </select>
              </div>
              <div className="form-field"><label>Location</label><button type="button" className="location-btn" onClick={getLocation}>📍 {data.location?.city || 'Use my current location'}</button></div>
              <div className="step-nav">
                <button type="button" className="auth-btn secondary" onClick={() => setStep(1)}>Back</button>
                <button type="button" className="auth-btn" onClick={() => setStep(3)} disabled={!data.age || !data.gender || !data.interestedIn}>Continue</button>
              </div>
            </>
          )}
          {step === 3 && (
            <>
              <h2>Your Bio</h2>
              <div className="form-field"><label>Tell us about yourself</label>
                <textarea value={data.bio} onChange={e => updateData('bio', e.target.value)} placeholder="I love..." maxLength={300} rows={4} />
                <small>{data.bio.length}/300</small>
              </div>
              <div className="step-nav">
                <button type="button" className="auth-btn secondary" onClick={() => setStep(2)}>Back</button>
                <button type="button" className="auth-btn" onClick={() => setStep(4)}>Continue</button>
              </div>
            </>
          )}
          {step === 4 && (
            <>
              <h2>Your Interests</h2>
              <p className="form-subtitle">Pick at least 3</p>
              <div className="interests-grid">
                {interestOptions.map(i => (
                  <button key={i} type="button" className={`interest-chip ${data.interests.includes(i) ? 'selected' : ''}`} onClick={() => toggleInterest(i)}>{i}</button>
                ))}
              </div>
              <div className="step-nav">
                <button type="button" className="auth-btn secondary" onClick={() => setStep(3)}>Back</button>
                <button type="submit" className="auth-btn" disabled={data.interests.length < 3 || loading}>{loading ? 'Creating...' : 'Create Account'}</button>
              </div>
            </>
          )}
          <p className="auth-footer">Already have an account? <Link to="/login">Sign in</Link></p>
        </form>
      </div>
    </div>
  );
}