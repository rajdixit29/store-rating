import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../services/api';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getUsers({ search, role, sortBy, sortOrder });
      setUsers(res.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, [search, role, sortBy, sortOrder]);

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
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">{users.length} total users</p>
        </div>
        <Link to="/admin/users/new" className="btn btn-primary">+ Add User</Link>
      </div>

      <div className="filters-row">
        <div className="search-input-wrapper" style={{ flex: 1 }}>
          <span className="search-icon">🔍</span>
          <input className="form-input search-input" placeholder="Search by name, email, or address..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width: 160 }} value={role} onChange={e => setRole(e.target.value)}>
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
          <option value="store_owner">Store Owner</option>
        </select>
      </div>

      <div className="card">
        {loading ? <div className="loading" style={{ height: 200 }}>Loading...</div> :
          users.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">👤</div><div className="empty-text">No users found</div></div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th onClick={() => handleSort('name')}>Name <SortIcon field="name" /></th>
                    <th onClick={() => handleSort('email')}>Email <SortIcon field="email" /></th>
                    <th onClick={() => handleSort('address')}>Address <SortIcon field="address" /></th>
                    <th onClick={() => handleSort('role')}>Role <SortIcon field="role" /></th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td style={{ fontWeight: 500 }}>{u.name}</td>
                      <td>{u.email}</td>
                      <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.address}</td>
                      <td><span className={`role-badge role-${u.role}`}>{u.role.replace('_', ' ')}</span></td>
                      <td><Link to={`/admin/users/${u.id}`} className="btn btn-sm btn-secondary">View</Link></td>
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
