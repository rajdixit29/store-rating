import React, { useEffect, useState } from 'react';
import { storesApi } from '../../services/api';

function StarDisplay({ value }) {
  return (
    <span className="stars">
      {[1,2,3,4,5].map(n => (
        <span key={n} className={`star ${n <= Math.round(value) ? 'filled' : 'empty'}`} style={{ cursor: 'default' }}>★</span>
      ))}
    </span>
  );
}

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('DESC');

  useEffect(() => {
    storesApi.getOwnerDashboard()
      .then(r => setData(r.data))
      .catch(err => setError(err.response?.data?.message || 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!data) return null;

  const { store, ratings } = data;

  const sortedRatings = [...ratings].sort((a, b) => {
    if (sortBy === 'value') return sortOrder === 'ASC' ? a.value - b.value : b.value - a.value;
    if (sortBy === 'name') return sortOrder === 'ASC' ? a.user.name.localeCompare(b.user.name) : b.user.name.localeCompare(a.user.name);
    return sortOrder === 'ASC'
      ? new Date(a.createdAt) - new Date(b.createdAt)
      : new Date(b.createdAt) - new Date(a.createdAt);
  });

  const handleSort = (field) => {
    if (sortBy === field) setSortOrder(o => o === 'ASC' ? 'DESC' : 'ASC');
    else { setSortBy(field); setSortOrder('ASC'); }
  };

  const SortIcon = ({ field }) => (
    <span className={`sort-icon ${sortBy === field ? 'active' : ''}`}>
      {sortBy === field ? (sortOrder === 'ASC' ? '↑' : '↓') : '↕'}
    </span>
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{store.name}</h1>
          <p className="page-subtitle">Store dashboard</p>
        </div>
      </div>

      <div className="stats-grid" style={{ marginBottom: '1.75rem' }}>
        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            {store.averageRating
              ? <><StarDisplay value={store.averageRating} /><span className="stat-value" style={{ fontSize: '1.5rem' }}>{store.averageRating}</span></>
              : <span className="stat-value" style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>No ratings</span>}
          </div>
          <div className="stat-label">Average Rating</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{ratings.length}</div>
          <div className="stat-label">Total Reviews</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Customer Ratings</h3>
        </div>
        {ratings.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">⭐</div><div className="empty-text">No ratings yet</div></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th onClick={() => handleSort('name')}>Customer <SortIcon field="name" /></th>
                  <th>Email</th>
                  <th onClick={() => handleSort('value')}>Rating <SortIcon field="value" /></th>
                  <th onClick={() => handleSort('createdAt')}>Date <SortIcon field="createdAt" /></th>
                </tr>
              </thead>
              <tbody>
                {sortedRatings.map(r => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 500 }}>{r.user.name}</td>
                    <td>{r.user.email}</td>
                    <td>
                      <StarDisplay value={r.value} />
                      <span style={{ marginLeft: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>({r.value}/5)</span>
                    </td>
                    <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
