import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import './Profile.css';

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const [formData, setFormData] = useState({ name: user?.name || '', age: user?.age || '', bio: user?.bio || '', interests: user?.interests || [] });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/users/profile', formData);
      updateUser(res.data);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
    } catch (err) { alert('Failed to save'); }
    finally { setSaving(false); }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('photo', file);
    try {
      const res = await api.post('/users/photos', fd);
      updateUser({ ...user, photos: res.data.photos });
    } catch (err) { alert('Upload failed'); }
  };

  return (
    <div className="profile-container">
      <header className="profile-header-section"><h2>My Profile</h2></header>
      <div className="profile-content">
        <div className="profile-photo-section">
          <img src={user?.photos?.[0] || 'https://picsum.photos/200?random=me'} alt="Profile" className="profile-photo-large" />
          <label className="upload-btn">📷 Add Photo<input type="file" accept="image/*" onChange={handlePhotoUpload} hidden /></label>
        </div>
        <form onSubmit={handleSave} className="profile-form">
          <div className="form-field"><label>Name</label><input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} /></div>
          <div className="form-field"><label>Age</label><input type="number" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} /></div>
          <div className="form-field"><label>Bio</label><textarea value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} rows={4} maxLength={300} /></div>
          {success && <div className="success-msg">✓ Profile saved!</div>}
          <button type="submit" className="save-btn" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
          <button type="button" className="logout-btn" onClick={logout}>Sign Out</button>
        </form>
      </div>
      <Navbar />
    </div>
  );
}