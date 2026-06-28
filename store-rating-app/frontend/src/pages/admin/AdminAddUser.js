import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminApi } from '../../services/api';

const validate = (form) => {
  const errors = {};
  if (form.name.length < 20 || form.name.length > 60) errors.name = 'Name must be 20–60 characters';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'Invalid email format';
  if (form.address.length > 400) errors.address = 'Address must not exceed 400 characters';
  if (form.password.length < 8 || form.password.length > 16) errors.password = 'Password must be 8–16 characters';
  else if (!/[A-Z]/.test(form.password)) errors.password = 'Password needs at least one uppercase letter';
  else if (!/[!@#$%^&*()\-_=+[\]{};':"|,.<>/?]/.test(form.password)) errors.password = 'Password needs at least one special character';
  return errors;
};

export default function AdminAddUser() {
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '', role: 'user' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setApiError('');
    setLoading(true);
    try {
      await adminApi.createUser(form);
      navigate('/admin/users');
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to create user');
    } finally { setLoading(false); }
  };

  const f = (field) => ({ value: form[field], onChange: e => setForm({ ...form, [field]: e.target.value }) });

  return (
    <div>
      <Link to="/admin/users" className="back-link">← Back to Users</Link>
      <div className="page-header">
        <h1 className="page-title">Add New User</h1>
      </div>
      <div className="card" style={{ maxWidth: 560 }}>
        {apiError && <div className="alert alert-error">{apiError}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input type="text" className="form-input" required {...f('name')} />
            <p className="form-hint">20–60 characters</p>
            {errors.name && <p className="form-error">{errors.name}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input type="email" className="form-input" required {...f('email')} />
            {errors.email && <p className="form-error">{errors.email}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Address</label>
            <input type="text" className="form-input" required {...f('address')} />
            {errors.address && <p className="form-error">{errors.address}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input type="password" className="form-input" required {...f('password')} />
            <p className="form-hint">8–16 chars, must include uppercase + special character</p>
            {errors.password && <p className="form-error">{errors.password}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Role</label>
            <select className="form-select" {...f('role')}>
              <option value="user">Normal User</option>
              <option value="admin">Administrator</option>
              <option value="store_owner">Store Owner</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create User'}
            </button>
            <Link to="/admin/users" className="btn btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
