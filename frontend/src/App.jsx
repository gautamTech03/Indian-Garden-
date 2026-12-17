
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import EntryPage from './pages/EntryPage.jsx';
import ProductsPage from './pages/ProductsPage.jsx';
import ProductDetails from './pages/ProductDetails.jsx';
import CustomBouquet from './pages/CustomBouquet.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import HomePage from './pages/HomePage.jsx';
import CartPage from './pages/CartPage.jsx';
import Profile from './pages/Profile.jsx';

import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminProducts from './pages/admin/AdminProducts.jsx';
import AdminCustomers from './pages/admin/AdminCustomers.jsx';
import AdminOrders from './pages/admin/AdminOrders.jsx';
import AdminCategories from './pages/admin/AdminCategories.jsx';

// ADMIN ROUTE PROTECTION
function AdminProtectedRoute({ children }) {
  const adminToken = localStorage.getItem('adminToken');

  if (!adminToken) {
    return <Navigate to="/" replace />;
  }

  return children;
}

// LOGIN PAGE
function Login() {
  return (
    <main className="ig-simple-page">
      <h1>Welcome Back</h1>
      <p>Please login to your account.</p>
    </main>
  );
}

function App() {
  return (
    <Routes>
      {/* CUSTOMER ROUTES */}
      <Route path="/" element={<EntryPage />} />
      <Route path="/home" element={<HomePage />} />
      <Route path="/products" element={<ProductsPage />} />
      <Route path="/products/:id" element={<ProductDetails />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/login" element={<Login />} />
      <Route path="/custom-bouquet" element={<CustomBouquet />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />

      {/* ADMIN DASHBOARD */}
      <Route
        path="/admin/dashboard"
        element={
          <AdminProtectedRoute>
            <AdminDashboard />
          </AdminProtectedRoute>
        }
      />

      {/* ADMIN PRODUCTS */}
      <Route
        path="/admin/products"
        element={
          <AdminProtectedRoute>
            <AdminProducts />
          </AdminProtectedRoute>
        }
      />

      {/* ADMIN CUSTOMERS */}
      <Route
        path="/admin/customers"
        element={
          <AdminProtectedRoute>
            <AdminCustomers />
          </AdminProtectedRoute>
        }
      />

      {/* ADMIN ORDERS */}
      <Route
        path="/admin/orders"
        element={
          <AdminProtectedRoute>
            <AdminOrders />
          </AdminProtectedRoute>
        }
      />

      {/* ADMIN CATEGORIES */}
      <Route
        path="/admin/categories"
        element={
          <AdminProtectedRoute>
            <AdminCategories />
          </AdminProtectedRoute>
        }
      />

      {/* FALLBACK */}
      <Route path="*" element={<EntryPage />} />
    </Routes>
  );
}

export default App;
  