import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import "../styles/Profile.css";

const API_URL = "http://localhost:5000/api/users/addresses";

const demoOrders = [
  {
    id: "IG2026001",
    product: "Blush Pink Rose Bouquet",
    image:
      "https://images.unsplash.com/photo-1494972308805-463bc619d34e?auto=format&fit=crop&w=500&q=85",
    quantity: 1,
    price: 1499,
    date: "12 December 2026",
    status: "On the Way",
  },
  {
    id: "IG2026002",
    product: "Elegant White Lily Bouquet",
    image:
      "https://images.unsplash.com/photo-1520763185298-1b434c919102?auto=format&fit=crop&w=500&q=85",
    quantity: 2,
    price: 2199,
    date: "05 December 2026",
    status: "Delivered",
  },
  {
    id: "IG2026003",
    product: "Classic Red Roses",
    image:
      "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=500&q=85",
    quantity: 1,
    price: 999,
    date: "28 November 2026",
    status: "Delivered",
  },
];

const demoFavourite = {
  name: "Classic Red Roses",
  image:
    "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=500&q=85",
  purchases: 5,
};

const emptyAddressForm = {
  label: "",
  fullName: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
};

function Profile() {
  const { user, token } = useAuth();

  const [activeSection, setActiveSection] = useState("overview");
  const [orders] = useState(demoOrders);

  const [addresses, setAddresses] = useState([]);
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [addressError, setAddressError] = useState("");

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  // All address fields start completely empty.
  const [addressForm, setAddressForm] = useState({
    ...emptyAddressForm,
  });

  const [profileMessage, setProfileMessage] = useState("");

  // AUTHENTICATED API REQUEST
  const addressRequest = async (url, options = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong.");
    }

    return data;
  };

  // FETCH ADDRESSES FROM DATABASE
  const fetchAddresses = async () => {
    try {
      setAddressesLoading(true);
      setAddressError("");

      const data = await addressRequest(API_URL);

      setAddresses(data.addresses || []);
    } catch (error) {
      console.error("Fetch addresses error:", error);
      setAddressError(error.message);
    } finally {
      setAddressesLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchAddresses();
    } else {
      setAddresses([]);
      setAddressesLoading(false);
      setAddressError("Please log in again to view your saved addresses.");
    }
  }, [token]);

  const activeOrders = orders.filter((order) => order.status === "On the Way");

  const totalSpent = orders.reduce(
    (total, order) => total + order.price * order.quantity,
    0,
  );

  // OPEN ADDRESS FORM
  const openAddressForm = (address = null) => {
    setProfileMessage("");
    setAddressError("");

    if (address) {
      // Editing loads the existing saved address.
      setEditingAddress(address.id);

      setAddressForm({
        label: address.label || "",
        fullName: address.fullName || "",
        phone: address.phone || "",
        address: address.address || "",
        city: address.city || "",
        state: address.state || "",
        pincode: address.pincode || "",
      });
    } else {
      // Adding a new address always starts with empty fields.
      setEditingAddress(null);

      setAddressForm({
        ...emptyAddressForm,
      });
    }

    setShowAddressForm(true);
  };

  // HANDLE INPUT CHANGES
  const handleAddressChange = (e) => {
    const { name, value } = e.target;

    setAddressForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // SAVE OR UPDATE ADDRESS
  const saveAddress = async (e) => {
    e.preventDefault();

    try {
      setAddressError("");
      setProfileMessage("");

      const payload = {
        ...addressForm,
        label: addressForm.label.trim() || "Home",
      };

      const url = editingAddress ? `${API_URL}/${editingAddress}` : API_URL;

      const method = editingAddress ? "PATCH" : "POST";

      const data = await addressRequest(url, {
        method,
        body: JSON.stringify(payload),
      });

      await fetchAddresses();

      setShowAddressForm(false);
      setEditingAddress(null);
      setAddressForm({ ...emptyAddressForm });

      setProfileMessage(data.message);
    } catch (error) {
      setAddressError(error.message);
    }
  };

  // DELETE ADDRESS
  const deleteAddress = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this address?",
    );

    if (!confirmed) return;

    try {
      setAddressError("");
      setProfileMessage("");

      const data = await addressRequest(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      await fetchAddresses();

      setProfileMessage(data.message);
    } catch (error) {
      setAddressError(error.message);
    }
  };

  // SET DEFAULT ADDRESS
  const setDefaultAddress = async (id) => {
    try {
      setAddressError("");
      setProfileMessage("");

      const data = await addressRequest(`${API_URL}/${id}/default`, {
        method: "PATCH",
      });

      await fetchAddresses();

      setProfileMessage(data.message);
    } catch (error) {
      setAddressError(error.message);
    }
  };

  // CLOSE FORM
  const closeAddressForm = () => {
    setShowAddressForm(false);
    setEditingAddress(null);
    setAddressForm({ ...emptyAddressForm });
    setAddressError("");
  };

  const menuItems = [
    { id: "overview", label: "Overview", icon: "⌂" },
    { id: "personal", label: "Personal Details", icon: "♙" },
    { id: "orders", label: "My Orders", icon: "▤" },
    { id: "addresses", label: "Saved Addresses", icon: "⌖" },
  ];

  return (
    <>
      <Header />

      <main className="profile-page">
        <div className="profile-container">
          <div className="profile-layout">
            {/* SIDEBAR */}
            <aside className="profile-sidebar">
              <div className="profile-user-card">
                <div className="profile-avatar">
                  {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                </div>

                <h2>{user?.name || "Customer"}</h2>

                <p>{user?.email || "Customer account"}</p>

                <span className="profile-member-label">
                  INDIAN GARDEN MEMBER
                </span>
              </div>

              <nav className="profile-navigation">
                <span className="profile-nav-heading">MY ACCOUNT</span>

                {menuItems.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    className={activeSection === item.id ? "active" : ""}
                    onClick={() => {
                      setActiveSection(item.id);
                      setProfileMessage("");
                      setAddressError("");
                    }}
                  >
                    <span>{item.icon}</span>
                    {item.label}
                    <span className="profile-nav-arrow">›</span>
                  </button>
                ))}
              </nav>

              <Link to="/products" className="profile-shop-link">
                Continue Shopping →
              </Link>
            </aside>

            {/* MAIN CONTENT */}
            <section className="profile-content">
              {profileMessage && (
                <div className="profile-success-message">{profileMessage}</div>
              )}

              {/* OVERVIEW */}
              {activeSection === "overview" && (
                <div className="profile-overview">
                  <div className="profile-welcome">
                    <div>
                      <span>WELCOME BACK</span>

                      <h2>Hello, {user?.name?.split(" ")[0] || "there"}!</h2>

                      <p>Here's what's blooming in your account.</p>
                    </div>

                    <div className="welcome-flower">✿</div>
                  </div>

                  {/* STATISTICS */}
                  <div className="profile-stats">
                    <article className="profile-stat-card">
                      <span className="stat-icon">▤</span>
                      <p>Total Orders</p>
                      <h3>{orders.length}</h3>
                    </article>

                    <article className="profile-stat-card">
                      <span className="stat-icon">♧</span>
                      <p>On the Way</p>
                      <h3>{activeOrders.length}</h3>
                    </article>

                    <article className="profile-stat-card">
                      <span className="stat-icon">₹</span>
                      <p>Total Spent</p>
                      <h3>₹{totalSpent.toLocaleString("en-IN")}</h3>
                    </article>
                  </div>

                  {/* ACTIVE ORDER */}
                  <div className="profile-section-card">
                    <div className="profile-section-heading">
                      <div>
                        <span>YOUR LATEST ORDER</span>
                        <h3>Currently on its way</h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveSection("orders")}
                      >
                        View All
                      </button>
                    </div>

                    {activeOrders.length > 0 ? (
                      activeOrders.map((order) => (
                        <div className="featured-order" key={order.id}>
                          <img src={order.image} alt={order.product} />

                          <div className="featured-order-details">
                            <h4>{order.product}</h4>
                            <p>Order #{order.id}</p>

                            <span className="order-status in-transit">
                              {order.status}
                            </span>
                          </div>

                          <strong>
                            ₹{order.price.toLocaleString("en-IN")}
                          </strong>
                        </div>
                      ))
                    ) : (
                      <p>No active orders.</p>
                    )}
                  </div>

                  {/* RECENT PURCHASE */}
                  <div className="profile-section-card">
                    <div className="profile-section-heading">
                      <div>
                        <span>YOUR SHOPPING HISTORY</span>
                        <h3>Recently Purchased</h3>
                      </div>
                    </div>

                    {orders.length > 0 && (
                      <div className="featured-order">
                        <img src={orders[0].image} alt={orders[0].product} />

                        <div className="featured-order-details">
                          <h4>{orders[0].product}</h4>
                          <p>Purchased on {orders[0].date}</p>
                        </div>

                        <strong>
                          ₹{orders[0].price.toLocaleString("en-IN")}
                        </strong>
                      </div>
                    )}
                  </div>

                  {/* FAVOURITE PRODUCT */}
                  <div className="profile-section-card favourite-card">
                    <div className="profile-section-heading">
                      <div>
                        <span>A LITTLE LOVE GOES A LONG WAY</span>
                        <h3>Your Favourite Flowers</h3>
                      </div>
                    </div>

                    <div className="favourite-product">
                      <img src={demoFavourite.image} alt={demoFavourite.name} />

                      <div>
                        <h4>{demoFavourite.name}</h4>

                        <p>Purchased {demoFavourite.purchases} times</p>

                        <span>Your most frequently purchased flowers.</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* PERSONAL DETAILS */}
              {activeSection === "personal" && (
                <div className="profile-section-card">
                  <div className="profile-section-heading">
                    <div>
                      <span>YOUR ACCOUNT</span>
                      <h3>Personal Details</h3>
                    </div>
                  </div>

                  <div className="personal-details-grid">
                    <div>
                      <label>Full Name</label>
                      <p>{user?.name || "Not available"}</p>
                    </div>

                    <div>
                      <label>Email Address</label>
                      <p>{user?.email || "Not available"}</p>
                    </div>

                    <div>
                      <label>Account Type</label>
                      <p>Customer</p>
                    </div>

                    <div>
                      <label>Member Since</label>
                      <p>Indian Garden Member</p>
                    </div>
                  </div>

                  <p className="profile-information-note">
                    Your account information is currently retrieved from your
                    registered customer account.
                  </p>
                </div>
              )}

              {/* MY ORDERS */}
              {activeSection === "orders" && (
                <div className="profile-section-card">
                  <div className="profile-section-heading">
                    <div>
                      <span>YOUR SHOPPING HISTORY</span>
                      <h3>My Orders</h3>
                    </div>

                    <span className="order-count">{orders.length} Orders</span>
                  </div>

                  <div className="profile-orders-list">
                    {orders.map((order) => (
                      <article className="profile-order-card" key={order.id}>
                        <div className="profile-order-top">
                          <div>
                            <span>ORDER ID</span>
                            <h4>#{order.id}</h4>
                          </div>

                          <span
                            className={`order-status ${
                              order.status === "Delivered"
                                ? "delivered"
                                : "in-transit"
                            }`}
                          >
                            {order.status}
                          </span>
                        </div>

                        <div className="profile-order-product">
                          <img src={order.image} alt={order.product} />

                          <div>
                            <h4>{order.product}</h4>
                            <p>Quantity: {order.quantity}</p>
                            <p>{order.date}</p>
                          </div>

                          <strong>
                            ₹
                            {(order.price * order.quantity).toLocaleString(
                              "en-IN",
                            )}
                          </strong>
                        </div>

                        {order.status === "On the Way" && (
                          <div className="demo-tracking">
                            <span>● Order Confirmed</span>
                            <span>● In Transit</span>
                            <span>○ Delivered</span>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {/* SAVED ADDRESSES */}
              {activeSection === "addresses" && (
                <div className="profile-section-card">
                  <div className="profile-section-heading">
                    <div>
                      <span>DELIVERY INFORMATION</span>
                      <h3>Saved Addresses</h3>
                    </div>

                    <button
                      type="button"
                      className="add-address-button"
                      onClick={() => openAddressForm()}
                    >
                      + Add Address
                    </button>
                  </div>

                  {addressError && (
                    <p className="profile-information-note">{addressError}</p>
                  )}

                  {addressesLoading ? (
                    <div className="empty-addresses">
                      <p>Loading your saved addresses...</p>
                    </div>
                  ) : addresses.length === 0 ? (
                    <div className="empty-addresses">
                      <span>⌖</span>
                      <h4>No saved addresses yet</h4>
                      <p>Add an address to make future deliveries easier.</p>
                    </div>
                  ) : (
                    <div className="saved-address-list">
                      {addresses.map((address) => (
                        <article
                          className="saved-address-card"
                          key={address.id}
                        >
                          <div className="saved-address-heading">
                            <span>⌖</span>
                            <strong>{address.label}</strong>

                            {address.isDefault && (
                              <span className="order-status delivered">
                                Default
                              </span>
                            )}
                          </div>

                          <h4>{address.fullName}</h4>
                          <p>{address.address}</p>

                          <p>
                            {address.city}, {address.state} - {address.pincode}
                          </p>

                          <p>Phone: {address.phone}</p>

                          <div className="address-actions">
                            <button
                              type="button"
                              onClick={() => openAddressForm(address)}
                            >
                              Edit
                            </button>

                            {!address.isDefault && (
                              <button
                                type="button"
                                onClick={() => setDefaultAddress(address.id)}
                              >
                                Set as Default
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => deleteAddress(address.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}

                  {/* ADDRESS FORM */}
                  {showAddressForm && (
                    <div className="address-form-wrapper">
                      <h3>
                        {editingAddress ? "Edit Address" : "Add New Address"}
                      </h3>

                      <form
                        className="profile-address-form"
                        onSubmit={saveAddress}
                      >
                        <div className="address-form-grid">
                          <div>
                            <label>Address Label</label>
                            <input
                              name="label"
                              value={addressForm.label}
                              onChange={handleAddressChange}
                              placeholder="Home, Work..."
                              required
                            />
                          </div>

                          <div>
                            <label>Full Name</label>
                            <input
                              name="fullName"
                              value={addressForm.fullName}
                              onChange={handleAddressChange}
                              placeholder="Enter recipient name"
                              required
                            />
                          </div>

                          <div>
                            <label>Phone Number</label>
                            <input
                              name="phone"
                              type="tel"
                              value={addressForm.phone}
                              onChange={handleAddressChange}
                              placeholder="Enter phone number"
                              required
                            />
                          </div>

                          <div>
                            <label>PIN Code</label>
                            <input
                              name="pincode"
                              value={addressForm.pincode}
                              onChange={handleAddressChange}
                              placeholder="Enter 6-digit PIN code"
                              pattern="[0-9]{6}"
                              maxLength={6}
                              required
                            />
                          </div>

                          <div className="address-full-width">
                            <label>Complete Address</label>
                            <textarea
                              name="address"
                              value={addressForm.address}
                              onChange={handleAddressChange}
                              placeholder="Enter house number, street, area..."
                              required
                            />
                          </div>

                          <div>
                            <label>City</label>
                            <input
                              name="city"
                              value={addressForm.city}
                              onChange={handleAddressChange}
                              placeholder="Enter city"
                              required
                            />
                          </div>

                          <div>
                            <label>State</label>
                            <input
                              name="state"
                              value={addressForm.state}
                              onChange={handleAddressChange}
                              placeholder="Enter state"
                              required
                            />
                          </div>
                        </div>

                        <div className="address-form-actions">
                          <button type="button" onClick={closeAddressForm}>
                            Cancel
                          </button>

                          <button type="submit">
                            {editingAddress ? "Update Address" : "Save Address"}
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default Profile;
