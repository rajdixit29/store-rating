import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../services/api';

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

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '' });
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
      await authApi.register(form);
      navigate('/login');
    } catch (err) {
      setApiError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const f = (field) => ({ value: form[field], onChange: e => setForm({ ...form, [field]: e.target.value }) });

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <span className="brand-icon">⭐</span>
          <span className="brand-name">RateStore</span>
        </div>
        <h1 className="auth-title">Create account</h1>
        <p className="auth-subtitle">Join the platform</p>

        {apiError && <div className="alert alert-error">{apiError}</div>}

        <form onSubmit={handleSubmit}>
          {[
            { key: 'name', label: 'Full Name', type: 'text', hint: '20–60 characters' },
            { key: 'email', label: 'Email', type: 'email' },
            { key: 'address', label: 'Address', type: 'text', hint: 'Max 400 characters' },
            { key: 'password', label: 'Password', type: 'password', hint: '8–16 chars, uppercase + special char' },
          ].map(({ key, label, type, hint }) => (
            <div className="form-group" key={key}>
              <label className="form-label">{label}</label>
              <input type={type} className="form-input" required {...f(key)} />
              {hint && <p className="form-hint">{hint}</p>}
              {errors[key] && <p className="form-error">{errors[key]}</p>}
            </div>
          ))}
          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
