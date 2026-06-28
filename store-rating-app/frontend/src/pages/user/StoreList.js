import React, { useEffect, useState } from 'react';
import { storesApi, ratingsApi } from '../../services/api';

function StarRating({ value, onChange, readonly }) {
  return (
    <div className="stars">
      {[1,2,3,4,5].map(n => (
        <span key={n} className={`star ${n <= value ? 'filled' : 'empty'}`}
          onClick={() => !readonly && onChange && onChange(n)}
          style={{ cursor: readonly ? 'default' : 'pointer' }}>
          ★
        </span>
      ))}
    </div>
  );
}

function RatingModal({ store, onClose, onSuccess }) {
  const [rating, setRating] = useState(store.userRating || 3);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isEdit = !!store.ratingId;

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (isEdit) {
        await ratingsApi.update(store.ratingId, { value: rating });
      } else {
        await ratingsApi.create({ value: rating, storeId: store.id });
      }
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit rating');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3 className="modal-title">{isEdit ? 'Update' : 'Rate'} "{store.name}"</h3>
        {error && <div className="alert alert-error">{error}</div>}
        <p style={{ marginBottom: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Select your rating:
        </p>
        <StarRating value={rating} onChange={setRating} />
        <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][rating]} ({rating}/5)
        </p>
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Saving...' : isEdit ? 'Update Rating' : 'Submit Rating'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function StoreList() {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedStore, setSelectedStore] = useState(null);

  const fetchStores = async () => {
    setLoading(true);
    try {
      const res = await storesApi.getAll({ search });
      setStores(res.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchStores(); }, [search]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Browse Stores</h1>
          <p className="page-subtitle">Find and rate stores on the platform</p>
        </div>
      </div>

      <div className="filters-row">
        <div className="search-input-wrapper" style={{ flex: 1 }}>
          <span className="search-icon">🔍</span>
          <input className="form-input search-input" placeholder="Search by name or address..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div className="loading" style={{ height: 300 }}>Loading stores...</div>
      ) : stores.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">🏪</div><div className="empty-text">No stores found</div></div>
      ) : (
        <div className="store-grid">
          {stores.map(store => (
            <div key={store.id} className="store-card">
              <div className="store-name">{store.name}</div>
              <div className="store-address">📍 {store.address}</div>
              <div className="store-meta">
                <div>
                  {store.averageRating
                    ? <><span className="rating-badge">⭐ {store.averageRating}</span> <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>({store.totalRatings} reviews)</span></>
                    : <span className="no-rating">No ratings yet</span>}
                </div>
              </div>
              {store.userRating !== null && (
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                  Your rating: <StarRating value={store.userRating} readonly />
                </div>
              )}
              <div className="store-actions">
                <button
                  className={`btn btn-sm ${store.userRating ? 'btn-secondary' : 'btn-primary'}`}
                  onClick={() => setSelectedStore(store)}>
                  {store.userRating ? '✏️ Update Rating' : '⭐ Rate Store'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedStore && (
        <RatingModal
          store={selectedStore}
          onClose={() => setSelectedStore(null)}
          onSuccess={() => { setSelectedStore(null); fetchStores(); }}
        />
      )}
    </div>
  );
}
