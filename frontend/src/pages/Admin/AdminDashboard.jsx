
import React, { useEffect, useState } from 'react';
import '../../styles/admin/AdminDashboard.css';

const API_URL = 'http://localhost:5000/api/admin/dashboard/stats';

function AdminDashboard() {
  const admin = JSON.parse(localStorage.getItem('admin') || '{}');
  const [stats, setStats] = useState({
    totalSales: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalProducts: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const token = localStorage.getItem('adminToken');

        if (!token) {
          window.location.href = '/';
          return;
        }

        const response = await fetch(API_URL, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load dashboard.');
        }

        setStats(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    window.location.href = '/';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="admin-layout">

      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span>✿</span>
          <h2>Indian Garden</h2>
          <p>ADMIN PANEL</p>
        </div>

        <nav className="admin-navigation">
          <a href="/admin/dashboard" className="active">
            <span>▦</span> Dashboard
          </a>

          <a href="/admin/orders">
            <span>♧</span> Orders
          </a>

          <a href="/admin/products">
            <span>❀</span> Products
          </a>

          <a href="/admin/customers">
            <span>♙</span> Customers
          </a>

          <a href="/admin/categories">
            <span>✿</span> Categories
          </a>
        </nav>

        <button className="admin-logout" onClick={handleLogout}>
          ↪ Logout
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome to your Indian Garden store.</p>
          </div>

          <div className="admin-user">
            <div className="admin-avatar">✿</div>
            <div>
              <strong>{admin.name || 'Administrator'}</strong>
              <span>Store Administrator</span>
            </div>
          </div>
        </header>

        <section className="admin-welcome">
          <div>
            <span>INDIAN GARDEN ADMINISTRATION</span>
            <h2>Let's grow something beautiful.</h2>
            <p>Manage your flowers, customers and orders from one place.</p>
          </div>

          <div className="admin-welcome-flower">🌷</div>
        </section>

        {error && (
          <p role="alert" style={{ color: '#b42318', marginBottom: '20px' }}>
            {error}
          </p>
        )}

        <section className="admin-stats">
          <article className="admin-stat-card">
            <span>Total Sales</span>
            <h2>{loading ? '...' : formatCurrency(stats.totalSales)}</h2>
            <p>Paid orders only</p>
          </article>

          <article className="admin-stat-card">
            <span>Total Orders</span>
            <h2>{loading ? '...' : stats.totalOrders}</h2>
            <p>All store orders</p>
          </article>

          <article className="admin-stat-card">
            <span>Total Customers</span>
            <h2>{loading ? '...' : stats.totalCustomers}</h2>
            <p>Registered customers</p>
          </article>

          <article className="admin-stat-card">
            <span>Total Products</span>
            <h2>{loading ? '...' : stats.totalProducts}</h2>
            <p>Active products</p>
          </article>
        </section>

        <section className="admin-content-card">
          <h2>Welcome to your Admin Panel!</h2>
          <p>
            Your dashboard is connected to your store data.
            You can monitor sales, orders, customers and products here.
          </p>
        </section>

      </main>
    </div>
  );
}

export default AdminDashboard;
