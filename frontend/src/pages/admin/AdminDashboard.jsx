import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Link } from 'react-router-dom';

const STATUS_COLORS = {
  pending: '#f59e0b', processing: '#3b82f6', shipped: '#8b5cf6', delivered: '#10b981', cancelled: '#ef4444',
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/admin/stats').then((r) => setStats(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div className="admin-page">
      <h1 className="admin-title">Dashboard</h1>

      <div className="stat-cards">
        <div className="stat-card">
          <span className="stat-label">Total Revenue</span>
          <span className="stat-value">${parseFloat(stats.totalRevenue).toFixed(2)}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Orders</span>
          <span className="stat-value">{stats.totalOrders}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Products</span>
          <span className="stat-value">{stats.totalProducts}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Customers</span>
          <span className="stat-value">{stats.totalUsers}</span>
        </div>
      </div>

      <div className="admin-section">
        <div className="admin-section-header">
          <h2>Recent Orders</h2>
          <Link to="/admin/orders" className="btn btn-outline btn-sm">View All</Link>
        </div>
        <table className="admin-table">
          <thead>
            <tr><th>ID</th><th>Customer</th><th>Amount</th><th>Status</th><th>Date</th></tr>
          </thead>
          <tbody>
            {stats.recentOrders.map((order) => (
              <tr key={order.id}>
                <td>#{order.id}</td>
                <td>{order.user_name}</td>
                <td>${parseFloat(order.total_amount).toFixed(2)}</td>
                <td><span className="status-dot" style={{ color: STATUS_COLORS[order.status] }}>{order.status}</span></td>
                <td>{new Date(order.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
