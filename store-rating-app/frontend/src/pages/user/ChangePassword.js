import React, { useState } from 'react';
import { userApi } from '../../services/api';

const validate = (form) => {
  const errors = {};
  if (!form.currentPassword) errors.currentPassword = 'Required';
  if (form.newPassword.length < 8 || form.newPassword.length > 16) errors.newPassword = 'Password must be 8–16 characters';
  else if (!/[A-Z]/.test(form.newPassword)) errors.newPassword = 'Must include at least one uppercase letter';
  else if (!/[!@#$%^&*()\-_=+[\]{};':"|,.<>/?]/.test(form.newPassword)) errors.newPassword = 'Must include at least one special character';
  return errors;
};

export default function ChangePassword() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '' });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setApiError('');
    setSuccess('');
    setLoading(true);
    try {
      await userApi.updatePassword(form);
      setSuccess('Password updated successfully!');
      setForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to update password');
    } finally { setLoading(false); }
  };

  const f = (field) => ({ value: form[field], onChange: e => setForm({ ...form, [field]: e.target.value }) });

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Change Password</h1>
      </div>
      <div className="card" style={{ maxWidth: 480 }}>
        {success && <div className="alert alert-success">{success}</div>}
        {apiError && <div className="alert alert-error">{apiError}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Current Password</label>
            <input type="password" className="form-input" required {...f('currentPassword')} />
            {errors.currentPassword && <p className="form-error">{errors.currentPassword}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input type="password" className="form-input" required {...f('newPassword')} />
            <p className="form-hint">8–16 chars, must include uppercase + special character</p>
            {errors.newPassword && <p className="form-error">{errors.newPassword}</p>}
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
