import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminStores from './pages/admin/AdminStores';
import AdminAddUser from './pages/admin/AdminAddUser';
import AdminAddStore from './pages/admin/AdminAddStore';
import AdminUserDetail from './pages/admin/AdminUserDetail';
import StoreList from './pages/user/StoreList';
import ChangePassword from './pages/user/ChangePassword';
import OwnerDashboard from './pages/owner/OwnerDashboard';
import Layout from './components/Layout';

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
}

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" />;
  if (user.role === 'store_owner') return <Navigate to="/owner/dashboard" />;
  return <Navigate to="/stores" />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/admin" element={
            <ProtectedRoute roles={['admin']}><Layout /></ProtectedRoute>
          }>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="users/new" element={<AdminAddUser />} />
            <Route path="users/:id" element={<AdminUserDetail />} />
            <Route path="stores" element={<AdminStores />} />
            <Route path="stores/new" element={<AdminAddStore />} />
          </Route>

          <Route path="/stores" element={
            <ProtectedRoute roles={['user']}><Layout /></ProtectedRoute>
          }>
            <Route index element={<StoreList />} />
            <Route path="password" element={<ChangePassword />} />
          </Route>

          <Route path="/owner" element={
            <ProtectedRoute roles={['store_owner']}><Layout /></ProtectedRoute>
          }>
            <Route path="dashboard" element={<OwnerDashboard />} />
            <Route path="password" element={<ChangePassword />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
