import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { storesApi } from '../../services/api';

const validate = (form) => {
  const errors = {};
  if (form.name.length < 20 || form.name.length > 60) errors.name = 'Store name must be 20–60 characters';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'Invalid email format';
  if (form.address.length > 400) errors.address = 'Address must not exceed 400 characters';
  return errors;
};

export default function AdminAddStore() {
  const [form, setForm] = useState({ name: '', email: '', address: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setLoading(true);
    try {
      await storesApi.create(form);
      navigate('/admin/stores');
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to create store');
    } finally { setLoading(false); }
  };

  const f = (field) => ({ value: form[field], onChange: e => setForm({ ...form, [field]: e.target.value }) });

  return (
    <div>
      <Link to="/admin/stores" className="back-link">← Back to Stores</Link>
      <div className="page-header"><h1 className="page-title">Add New Store</h1></div>
      <div className="card" style={{ maxWidth: 560 }}>
        {apiError && <div className="alert alert-error">{apiError}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Store Name</label>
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
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Store'}
            </button>
            <Link to="/admin/stores" className="btn btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
