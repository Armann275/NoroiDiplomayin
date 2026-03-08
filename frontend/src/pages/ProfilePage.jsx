import { useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const ProfilePage = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmNew: '' });
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.currentPassword) e.currentPassword = 'Current password is required.';
    if (form.newPassword.length < 6) e.newPassword = 'New password must be at least 6 characters.';
    if (form.newPassword !== form.confirmNew) e.confirmNew = 'Passwords do not match.';
    return e;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return; }
    try {
      setLoading(true);
      setMsg('');
      await api.put('/api/auth/password', { currentPassword: form.currentPassword, newPassword: form.newPassword });
      setMsg('Password updated successfully.');
      setForm({ currentPassword: '', newPassword: '', confirmNew: '' });
    } catch (err) {
      setMsg(err.response?.data?.error || 'Failed to update password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container profile-page">
      <h1 className="page-title">My Profile</h1>

      <div className="profile-grid">
        <div className="profile-info-card">
          <h2>Account Details</h2>
          <div className="profile-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
          <div className="profile-field"><label>Name</label><span>{user?.name}</span></div>
          <div className="profile-field"><label>Email</label><span>{user?.email}</span></div>
          <div className="profile-field"><label>Role</label><span className="role-badge">{user?.role}</span></div>
        </div>

        <div className="profile-password-card">
          <h2>Change Password</h2>
          <form onSubmit={handleSubmit} noValidate>
            {[
              { name: 'currentPassword', label: 'Current Password' },
              { name: 'newPassword', label: 'New Password' },
              { name: 'confirmNew', label: 'Confirm New Password' },
            ].map(({ name, label }) => (
              <div className="form-group" key={name}>
                <label htmlFor={name}>{label}</label>
                <input
                  type="password"
                  id={name}
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  className={`form-input ${errors[name] ? 'input-error' : ''}`}
                />
                {errors[name] && <span className="form-error">{errors[name]}</span>}
              </div>
            ))}
            {msg && <p className="action-msg">{msg}</p>}
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
