
import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import '../../styles/admin/AdminDashboard.css';
import '../../styles/admin/AdminOrders.css';

const API_URL = 'http://localhost:5000/api/admin/orders';

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [paymentFilter, setPaymentFilter] = useState('ALL');

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState('');
  const [updatingOrder, setUpdatingOrder] = useState(false);

  const admin = JSON.parse(localStorage.getItem('admin') || '{}');

  const token = localStorage.getItem('adminToken');

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch orders.');
      }

      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      window.location.href = '/';
      return;
    }

    fetchOrders();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    window.location.href = '/';
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Number(amount || 0));

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        order.orderNumber?.toLowerCase().includes(searchValue) ||
        order.customerName?.toLowerCase().includes(searchValue) ||
        order.email?.toLowerCase().includes(searchValue) ||
        order.phone?.includes(searchValue);

      const matchesStatus =
        statusFilter === 'ALL' || order.status === statusFilter;

      const matchesPayment =
        paymentFilter === 'ALL' ||
        order.paymentStatus === paymentFilter;

      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [orders, search, statusFilter, paymentFilter]);

  const fetchOrderDetails = async (id) => {
    try {
      setSelectedOrder(null);
      setDetailsError('');
      setDetailsLoading(true);

      const response = await fetch(`${API_URL}/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load order details.');
      }

      setSelectedOrder(data.order);
    } catch (err) {
      setDetailsError(err.message);
    } finally {
      setDetailsLoading(false);
    }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      setUpdatingOrder(true);

      const response = await fetch(`${API_URL}/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update order.');
      }

      setSelectedOrder(data.order);
      await fetchOrders();
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingOrder(false);
    }
  };

  const statusClass = (status) =>
    `order-status order-status-${status?.toLowerCase()}`;

  const totalSales = orders
    .filter(
      (order) =>
        order.paymentStatus === 'PAID' &&
        order.status !== 'CANCELLED'
    )
    .reduce((total, order) => total + Number(order.totalAmount), 0);

  const pendingOrders = orders.filter(
    (order) => order.status === 'PENDING'
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === 'DELIVERED'
  ).length;

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span>✿</span>
          <h2>Indian Garden</h2>
          <p>ADMIN PANEL</p>
        </div>

        <nav className="admin-navigation">
          <Link to="/admin/dashboard">
            <span>▦</span> Dashboard
          </Link>

          <Link to="/admin/orders" className="active">
            <span>♧</span> Orders
          </Link>

          <Link to="/admin/products">
            <span>❀</span> Products
          </Link>

          <Link to="/admin/customers">
            <span>♙</span> Customers
          </Link>
        </nav>

        <button className="admin-logout" onClick={handleLogout}>
          ↪ Logout
        </button>
      </aside>

      <main className="admin-main admin-orders-main">
        <header className="admin-topbar">
          <div>
            <h1>Orders</h1>
            <p>Manage and track your Indian Garden orders.</p>
          </div>

          <div className="admin-user">
            <div className="admin-avatar">✿</div>
            <div>
              <strong>{admin.name || 'Administrator'}</strong>
              <span>Store Administrator</span>
            </div>
          </div>
        </header>

        <section className="orders-welcome">
          <div>
            <span>INDIAN GARDEN ADMINISTRATION</span>
            <h2>Every order tells a story.</h2>
            <p>Manage customer purchases and keep every delivery on track.</p>
          </div>
          <div className="orders-welcome-flower">🌸</div>
        </section>

        <section className="orders-summary">
          <article>
            <span>Total Orders</span>
            <h2>{orders.length}</h2>
            <p>All received orders</p>
          </article>

          <article>
            <span>Pending Orders</span>
            <h2>{pendingOrders}</h2>
            <p>Awaiting confirmation</p>
          </article>

          <article>
            <span>Delivered Orders</span>
            <h2>{deliveredOrders}</h2>
            <p>Successfully delivered</p>
          </article>

          <article>
            <span>Paid Sales</span>
            <h2>{formatCurrency(totalSales)}</h2>
            <p>Paid orders only</p>
          </article>
        </section>

        <section className="orders-directory">
          <div className="orders-directory-header">
            <div>
              <h2>All Orders</h2>
              <p>View and manage customer orders.</p>
            </div>

            <button
              className="orders-refresh-button"
              onClick={fetchOrders}
              disabled={loading}
            >
              ↻ Refresh
            </button>
          </div>

          <div className="orders-filters">
            <input
              type="text"
              placeholder="Search order, customer, email or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Order Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="PROCESSING">Processing</option>
              <option value="SHIPPED">Shipped</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
            </select>

            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
            >
              <option value="ALL">All Payment Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="PAID">Paid</option>
              <option value="FAILED">Failed</option>
              <option value="REFUNDED">Refunded</option>
            </select>
          </div>

          {error && <p className="orders-error">{error}</p>}

          {loading ? (
            <p className="orders-message">Loading orders...</p>
          ) : filteredOrders.length === 0 ? (
            <p className="orders-message">No orders found.</p>
          ) : (
            <div className="orders-table-wrapper">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Order Number</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="order-number">
                        {order.orderNumber}
                      </td>
                      <td>
                        <strong>{order.customerName}</strong>
                        <small>{order.email}</small>
                      </td>
                      <td>{formatDate(order.createdAt)}</td>
                      <td>{order.items?.length || 0}</td>
                      <td>{formatCurrency(order.totalAmount)}</td>
                      <td>
                        <span className={statusClass(order.paymentStatus)}>
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td>
                        <span className={statusClass(order.status)}>
                          {order.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="orders-view-button"
                          onClick={() => fetchOrderDetails(order.id)}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="orders-result-count">
            Showing {filteredOrders.length} of {orders.length} orders
          </div>
        </section>
      </main>

      {(detailsLoading || detailsError || selectedOrder) && (
        <div
          className="order-modal-overlay"
          onClick={() => {
            setSelectedOrder(null);
            setDetailsError('');
          }}
        >
          <div
            className="order-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="order-modal-close"
              onClick={() => {
                setSelectedOrder(null);
                setDetailsError('');
              }}
            >
              ×
            </button>

            {detailsLoading ? (
              <p className="orders-message">Loading order details...</p>
            ) : detailsError ? (
              <p className="orders-error">{detailsError}</p>
            ) : selectedOrder ? (
              <>
                <div className="order-modal-header">
                  <span>ORDER DETAILS</span>
                  <h2>{selectedOrder.orderNumber}</h2>
                  <p>
                    Placed on {formatDate(selectedOrder.createdAt)}
                  </p>
                </div>

                <div className="order-detail-section">
                  <h3>Customer Information</h3>
                  <p><strong>Name:</strong> {selectedOrder.customerName}</p>
                  <p><strong>Email:</strong> {selectedOrder.email}</p>
                  <p><strong>Phone:</strong> {selectedOrder.phone}</p>
                </div>

                <div className="order-detail-section">
                  <h3>Delivery Address</h3>
                  <p>{selectedOrder.address}</p>
                  {selectedOrder.landmark && <p>{selectedOrder.landmark}</p>}
                  <p>
                    {selectedOrder.city}, {selectedOrder.state} - {selectedOrder.pincode}
                  </p>
                  {selectedOrder.deliveryInstructions && (
                    <p><strong>Instructions:</strong> {selectedOrder.deliveryInstructions}</p>
                  )}
                  {selectedOrder.giftMessage && (
                    <p><strong>Gift message:</strong> {selectedOrder.giftMessage}</p>
                  )}
                </div>

                <div className="order-detail-section">
                  <h3>Purchased Items</h3>

                  {selectedOrder.items?.map((item) => (
                    <div className="order-detail-item" key={item.id}>
                      <img src={item.productImage} alt={item.productName} />
                      <div>
                        <strong>{item.productName}</strong>
                        <p>Qty: {item.quantity}</p>
                        <p>{formatCurrency(item.unitPrice)} each</p>
                      </div>
                      <strong>{formatCurrency(item.totalPrice)}</strong>
                    </div>
                  ))}
                </div>

                <div className="order-detail-section order-total-section">
                  <p>Subtotal: {formatCurrency(selectedOrder.subtotal)}</p>
                  <p>Delivery: {formatCurrency(selectedOrder.deliveryCharge)}</p>
                  <h3>Total: {formatCurrency(selectedOrder.totalAmount)}</h3>
                  <p>
                    Payment Status:{' '}
                    <span className={statusClass(selectedOrder.paymentStatus)}>
                      {selectedOrder.paymentStatus}
                    </span>
                  </p>
                </div>

                <div className="order-detail-section">
                  <h3>Shipment Information</h3>

                  {selectedOrder.shipment ? (
                    <>
                      <p><strong>Courier:</strong> {selectedOrder.shipment.courierName || 'Not assigned'}</p>
                      <p><strong>AWB:</strong> {selectedOrder.shipment.awbCode || 'Not available'}</p>
                      <p><strong>Shipment Status:</strong> {selectedOrder.shipment.status}</p>
                      {selectedOrder.shipment.trackingUrl && (
                        <a
                          href={selectedOrder.shipment.trackingUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Track Shipment
                        </a>
                      )}
                    </>
                  ) : (
                    <p>No shipment has been created yet.</p>
                  )}
                </div>

                <div className="order-detail-section">
                  <h3>Update Order Status</h3>

                  <select
                    value={selectedOrder.status}
                    onChange={(e) =>
                      updateOrderStatus(selectedOrder.id, e.target.value)
                    }
                    disabled={updatingOrder}
                  >
                    <option value="PENDING">Pending</option>
                    <option value="CONFIRMED">Confirmed</option>
                    <option value="PROCESSING">Processing</option>
                    <option value="SHIPPED">Shipped</option>
                    <option value="DELIVERED">Delivered</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>

                  {updatingOrder && <p>Updating status...</p>}
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;
