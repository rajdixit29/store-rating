import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../services/api';

export default function AdminStores() {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    adminApi.getStores({ search, sortBy, sortOrder }).then(r => setStores(r.data)).finally(() => setLoading(false));
  }, [search, sortBy, sortOrder]);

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
          <h1 className="page-title">Stores</h1>
          <p className="page-subtitle">{stores.length} stores registered</p>
        </div>
        <Link to="/admin/stores/new" className="btn btn-primary">+ Add Store</Link>
      </div>

      <div className="filters-row">
        <div className="search-input-wrapper" style={{ flex: 1 }}>
          <span className="search-icon">🔍</span>
          <input className="form-input search-input" placeholder="Search by name, email, or address..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="card">
        {loading ? <div className="loading" style={{ height: 200 }}>Loading...</div> :
          stores.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">🏪</div><div className="empty-text">No stores found</div></div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th onClick={() => handleSort('name')}>Name <SortIcon field="name" /></th>
                    <th onClick={() => handleSort('email')}>Email <SortIcon field="email" /></th>
                    <th onClick={() => handleSort('address')}>Address <SortIcon field="address" /></th>
                    <th>Rating</th>
                    <th>Reviews</th>
                  </tr>
                </thead>
                <tbody>
                  {stores.map(s => (
                    <tr key={s.id}>
                      <td style={{ fontWeight: 500 }}>{s.name}</td>
                      <td>{s.email}</td>
                      <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.address}</td>
                      <td>
                        {s.averageRating
                          ? <span className="rating-badge">⭐ {s.averageRating}</span>
                          : <span className="no-rating">No ratings</span>}
                      </td>
                      <td>{s.totalRatings}</td>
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
