import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { adminApi } from '../../services/api';

export default function AdminUserDetail() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getUserDetail(id).then(r => setUser(r.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading">Loading...</div>;
  if (!user) return <div>User not found</div>;

  return (
    <div>
      <Link to="/admin/users" className="back-link">← Back to Users</Link>
      <div className="page-header">
        <h1 className="page-title">User Detail</h1>
      </div>
      <div className="card">
        <div className="detail-grid">
          <div className="detail-item">
            <label>Full Name</label>
            <p>{user.name}</p>
          </div>
          <div className="detail-item">
            <label>Email</label>
            <p>{user.email}</p>
          </div>
          <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
            <label>Address</label>
            <p>{user.address}</p>
          </div>
          <div className="detail-item">
            <label>Role</label>
            <p><span className={`role-badge role-${user.role}`}>{user.role.replace('_', ' ')}</span></p>
          </div>
          <div className="detail-item">
            <label>Member Since</label>
            <p>{new Date(user.createdAt).toLocaleDateString()}</p>
          </div>
          {user.role === 'store_owner' && (
            <>
              <div className="detail-item">
                <label>Store Name</label>
                <p>{user.ownedStore?.name || 'N/A'}</p>
              </div>
              <div className="detail-item">
                <label>Store Rating</label>
                <p>{user.storeRating ? <span className="rating-badge">⭐ {user.storeRating}</span> : 'No ratings yet'}</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
