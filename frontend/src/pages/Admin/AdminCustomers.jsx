
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import '../../styles/admin/AdminDashboard.css';
import '../../styles/admin/AdminCustomers.css';

const API_URL = 'http://localhost:5000/api/admin/customers';

function AdminCustomers() {
  const admin = JSON.parse(localStorage.getItem('admin') || '{}');
  const token = localStorage.getItem('adminToken');

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState('');

  useEffect(() => {
    if (!token) {
      window.location.href = '/';
      return;
    }

    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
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
        throw new Error(data.message || 'Unable to fetch customers.');
      }

      setCustomers(data.customers || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomerDetails = async (customerId) => {
    try {
      setDetailsLoading(true);
      setDetailsError('');
      setSelectedCustomer(null);

      const response = await fetch(`${API_URL}/${customerId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch customer details.');
      }

      setSelectedCustomer(data.customer);
    } catch (err) {
      setDetailsError(err.message);
    } finally {
      setDetailsLoading(false);
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);

  const formatDate = (date) => {
    if (!date) return 'Not available';

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const filteredCustomers = customers.filter((customer) => {
    const searchValue = search.toLowerCase();

    return (
      customer.name?.toLowerCase().includes(searchValue) ||
      customer.email?.toLowerCase().includes(searchValue) ||
      customer.phone?.toLowerCase().includes(searchValue)
    );
  });

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    window.location.href = '/';
  };

  return (
    <div className="admin-layout admin-customers-page">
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

          <a href="/admin/orders">
            <span>♧</span> Orders
          </a>

          <Link to="/admin/products">
            <span>❀</span> Products
          </Link>

          <Link to="/admin/customers" className="active">
            <span>♙</span> Customers
          </Link>

          <a href="/admin/categories">
            <span>✿</span> Categories
          </a>
        </nav>

        <button className="admin-logout" onClick={handleLogout}>
          ↪ Logout
        </button>
      </aside>

      <main className="admin-main admin-customers-main">
        <header className="admin-topbar">
          <div>
            <h1>Customers</h1>
            <p>Get to know the people who love your flowers.</p>
          </div>

          <div className="admin-user">
            <div className="admin-avatar">✿</div>
            <div>
              <strong>{admin.name || 'Administrator'}</strong>
              <span>Store Administrator</span>
            </div>
          </div>
        </header>

        <section className="customers-welcome">
          <div>
            <span>INDIAN GARDEN COMMUNITY</span>
            <h2>Every customer matters.</h2>
            <p>View customer information and their shopping history.</p>
          </div>

          <div className="customers-welcome-flower">🌼</div>
        </section>

        <section className="customers-summary">
          <div className="customers-summary-card">
            <span>Total Customers</span>
            <strong>{customers.length}</strong>
            <p>Registered accounts</p>
          </div>

          <div className="customers-summary-card">
            <span>Customers With Orders</span>
            <strong>
              {customers.filter((customer) => customer.totalOrders > 0).length}
            </strong>
            <p>Have placed at least one order</p>
          </div>

          <div className="customers-summary-card">
            <span>Total Customer Spending</span>
            <strong>
              {formatCurrency(
                customers.reduce(
                  (total, customer) => total + Number(customer.totalSpent || 0),
                  0
                )
              )}
            </strong>
            <p>Paid orders only</p>
          </div>
        </section>

        <section className="customers-list-section">
          <div className="customers-list-heading">
            <div>
              <h2>Customer Directory</h2>
              <p>Browse and view your registered customers.</p>
            </div>
          </div>

          <div className="customers-search">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search by name, email or phone..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          {error && (
            <p className="customers-error" role="alert">
              {error}
            </p>
          )}

          {loading ? (
            <div className="customers-empty">Loading customers...</div>
          ) : filteredCustomers.length === 0 ? (
            <div className="customers-empty">
              <span>♙</span>
              <h3>No customers found</h3>
              <p>Try another search term.</p>
            </div>
          ) : (
            <div className="customers-table-wrapper">
              <table className="customers-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Phone</th>
                    <th>Joined</th>
                    <th>Orders</th>
                    <th>Total Spent</th>
                    <th>Details</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCustomers.map((customer) => (
                    <tr key={customer.id}>
                      <td>
                        <div className="customer-identity">
                          <div className="customer-avatar">
                            {customer.name?.charAt(0).toUpperCase() || '?'}
                          </div>

                          <div>
                            <strong>{customer.name}</strong>
                            <span>{customer.email}</span>
                          </div>
                        </div>
                      </td>

                      <td>{customer.phone}</td>
                      <td>{formatDate(customer.createdAt)}</td>
                      <td>{customer.totalOrders}</td>
                      <td className="customer-spending">
                        {formatCurrency(customer.totalSpent)}
                      </td>

                      <td>
                        <button
                          className="customer-view-button"
                          onClick={() => fetchCustomerDetails(customer.id)}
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

          {!loading && (
            <p className="customers-result-count">
              Showing {filteredCustomers.length} of {customers.length} customers
            </p>
          )}
        </section>
      </main>

      {(detailsLoading || detailsError || selectedCustomer) && (
        <div
          className="customer-modal-backdrop"
          onClick={() => {
            if (!detailsLoading) {
              setSelectedCustomer(null);
              setDetailsError('');
            }
          }}
        >
          <section
            className="customer-details-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="customer-modal-header">
              <div>
                <span>INDIAN GARDEN</span>
                <h2>Customer Details</h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedCustomer(null);
                  setDetailsError('');
                }}
                aria-label="Close customer details"
              >
                ×
              </button>
            </div>

            {detailsLoading ? (
              <div className="customers-empty">Loading customer details...</div>
            ) : detailsError ? (
              <p className="customers-error" role="alert">
                {detailsError}
              </p>
            ) : selectedCustomer ? (
              <>
                <div className="customer-profile-info">
                  <div className="customer-large-avatar">
                    {selectedCustomer.name?.charAt(0).toUpperCase() || '?'}
                  </div>

                  <div>
                    <h3>{selectedCustomer.name}</h3>
                    <p>{selectedCustomer.email}</p>
                    <p>{selectedCustomer.phone}</p>
                    <span>Joined {formatDate(selectedCustomer.createdAt)}</span>
                  </div>
                </div>

                <div className="customer-detail-stats">
                  <div>
                    <span>Total Orders</span>
                    <strong>{selectedCustomer.totalOrders}</strong>
                  </div>

                  <div>
                    <span>Total Spent</span>
                    <strong>{formatCurrency(selectedCustomer.totalSpent)}</strong>
                  </div>
                </div>

                <div className="customer-detail-section">
                  <h3>Saved Addresses</h3>

                  {selectedCustomer.addresses?.length > 0 ? (
                    selectedCustomer.addresses.map((address) => (
                      <div className="customer-address-card" key={address.id}>
                        <strong>
                          {address.label || 'Address'}
                          {address.isDefault ? ' · Default' : ''}
                        </strong>
                        <p>{address.fullName}</p>
                        <p>{address.phone}</p>
                        <p>{address.address}</p>
                        <p>
                          {address.city}, {address.state} - {address.pincode}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="customer-no-data">
                      No saved addresses.
                    </p>
                  )}
                </div>

                <div className="customer-detail-section">
                  <h3>Order History</h3>

                  {selectedCustomer.orders?.length > 0 ? (
                    selectedCustomer.orders.map((order) => (
                      <article className="customer-order-card" key={order.id}>
                        <div className="customer-order-heading">
                          <div>
                            <strong>{order.orderNumber}</strong>
                            <span>{formatDate(order.createdAt)}</span>
                          </div>

                          <strong>{formatCurrency(order.totalAmount)}</strong>
                        </div>

                        <div className="customer-order-status">
                          <span>{order.status}</span>
                          <span>{order.paymentStatus}</span>
                        </div>

                        <div className="customer-order-items">
                          {order.items?.map((item) => (
                            <div className="customer-order-item" key={item.id}>
                              <img
                                src={item.productImage}
                                alt={item.productName}
                              />

                              <div>
                                <strong>{item.productName}</strong>
                                <span>
                                  {item.quantity} × {formatCurrency(item.unitPrice)}
                                </span>
                              </div>

                              <strong>{formatCurrency(item.totalPrice)}</strong>
                            </div>
                          ))}
                        </div>
                      </article>
                    ))
                  ) : (
                    <p className="customer-no-data">
                      This customer hasn't placed any orders yet.
                    </p>
                  )}
                </div>
              </>
            ) : null}
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminCustomers;
