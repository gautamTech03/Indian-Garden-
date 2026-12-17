
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import '../styles/CartPage.css';

const API_URL = 'http://localhost:5000/api/users/addresses';

const emptyDeliveryForm = {
  fullName: '',
  email: '',
  phone: '',
  label: '',
  address: '',
  landmark: '',
  city: '',
  state: '',
  pincode: '',
  instructions: '',
  giftMessage: '',
};

function CartPage() {
  const {
    cartItems,
    cartCount,
    subtotal,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const { user, token } = useAuth();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [addressLoading, setAddressLoading] = useState(true);
  const [addressError, setAddressError] = useState('');

  const [deliveryForm, setDeliveryForm] = useState({
    ...emptyDeliveryForm,
    fullName: user?.name || '',
    email: user?.email || '',
  });

  const [formError, setFormError] = useState('');

  // FETCH SAVED ADDRESSES
  useEffect(() => {
    const fetchAddresses = async () => {
      if (!token) {
        setAddresses([]);
        setAddressLoading(false);
        return;
      }

      try {
        setAddressLoading(true);
        setAddressError('');

        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || 'Unable to fetch saved addresses.'
          );
        }

        const savedAddresses = data.addresses || [];

        setAddresses(savedAddresses);

        if (savedAddresses.length > 0) {
          const defaultAddress =
            savedAddresses.find((address) => address.isDefault) ||
            savedAddresses[0];

          setSelectedAddressId(defaultAddress.id);

          setDeliveryForm((previous) => ({
            ...previous,
            fullName: defaultAddress.fullName || user?.name || '',
            email: user?.email || '',
            phone: defaultAddress.phone || '',
            label: defaultAddress.label || '',
            address: defaultAddress.address || '',
            city: defaultAddress.city || '',
            state: defaultAddress.state || '',
            pincode: defaultAddress.pincode || '',
          }));
        } else {
          setSelectedAddressId('');

          setDeliveryForm({
            ...emptyDeliveryForm,
            fullName: user?.name || '',
            email: user?.email || '',
          });
        }
      } catch (error) {
        console.error('Fetch addresses error:', error);
        setAddressError(error.message);
      } finally {
        setAddressLoading(false);
      }
    };

    fetchAddresses();
  }, [token, user?.name, user?.email]);

  // HANDLE SAVED ADDRESS SELECTION
  const handleAddressSelection = (e) => {
    const addressId = e.target.value;

    setSelectedAddressId(addressId);
    setFormError('');

    if (!addressId) {
      setDeliveryForm({
        ...emptyDeliveryForm,
        fullName: user?.name || '',
        email: user?.email || '',
      });

      return;
    }

    const selectedAddress = addresses.find(
      (address) => String(address.id) === String(addressId)
    );

    if (!selectedAddress) return;

    setDeliveryForm((previous) => ({
      ...previous,
      fullName: selectedAddress.fullName || '',
      email: user?.email || '',
      phone: selectedAddress.phone || '',
      label: selectedAddress.label || '',
      address: selectedAddress.address || '',
      city: selectedAddress.city || '',
      state: selectedAddress.state || '',
      pincode: selectedAddress.pincode || '',
      landmark: '',
    }));
  };

  // HANDLE FORM INPUTS
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setDeliveryForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // CHANGE QUANTITY AND PRICES
  const deliveryCharge = 0;
  const grandTotal = subtotal + deliveryCharge;

  const formatPrice = (price) =>
    `₹${Number(price).toLocaleString('en-IN')}`;

  // PLACE ORDER - CHECKOUT WILL BE CONNECTED NEXT
  const handlePlaceOrder = (e) => {
    e.preventDefault();

    setFormError('');

    const requiredFields = [
      'fullName',
      'email',
      'phone',
      'address',
      'city',
      'state',
      'pincode',
    ];

    const missingField = requiredFields.find(
      (field) => !String(deliveryForm[field] || '').trim()
    );

    if (missingField) {
      setFormError('Please complete all required delivery details.');
      return;
    }

    if (!/^[0-9]{10}$/.test(deliveryForm.phone)) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (!/^[0-9]{6}$/.test(deliveryForm.pincode)) {
      setFormError('Please enter a valid 6-digit PIN code.');
      return;
    }

    setFormError(
      'Your delivery details are ready. Order placement will be connected in the next step.'
    );
  };

  return (
    <>
      <Header />

      <main className="cart-page">
        <div className="cart-container">


          {cartItems.length === 0 ? (
            <div className="empty-cart">
              <div className="empty-cart-icon">♧</div>

              <h2>Your cart is waiting for something beautiful</h2>

              <p>
                Explore our collection and find the perfect blooms
                to brighten someone's day.
              </p>

              <Link
                to="/products"
                className="continue-shopping-button"
              >
                Explore Our Flowers
              </Link>
            </div>
          ) : (
            <form className="checkout-layout" onSubmit={handlePlaceOrder}>

              {/* LEFT SIDE - DELIVERY FORM */}
              <section className="checkout-form-section">

                <div className="checkout-section-heading">
                  <span>01 — DELIVERY INFORMATION</span>
                  <h2>Where should we deliver your Blooms?</h2>
                  <p>
                    Please provide the recipient's contact and delivery
                    details.
                  </p>
                </div>

                {/* CONTACT DETAILS */}
                <div className="checkout-form-card">
                  <div className="checkout-card-heading">
                    <span className="checkout-step-number">01</span>
                    <div>
                      <h3>Contact Information</h3>
                      <p>Who should we contact about this order?</p>
                    </div>
                  </div>

                  <div className="checkout-fields-grid">

                    <div className="checkout-field">
                      <label htmlFor="fullName">
                        Recipient's Full Name *
                      </label>
                      <input
                        id="fullName"
                        name="fullName"
                        value={deliveryForm.fullName}
                        onChange={handleInputChange}
                        placeholder="Enter full name"
                        autoComplete="name"
                        required
                      />
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="email">
                        Email Address *
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={deliveryForm.email}
                        onChange={handleInputChange}
                        placeholder="Enter email address"
                        autoComplete="email"
                        required
                      />
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="phone">
                        Mobile Number *
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={deliveryForm.phone}
                        onChange={handleInputChange}
                        placeholder="10-digit mobile number"
                        maxLength={10}
                        pattern="[0-9]{10}"
                        autoComplete="tel"
                        required
                      />
                    </div>

                  </div>
                </div>

                {/* SAVED ADDRESSES */}
                <div className="checkout-form-card">
                  <div className="checkout-card-heading">
                    <span className="checkout-step-number">02</span>
                    <div>
                      <h3>Delivery Address</h3>
                      <p>Where would you like your flowers delivered?</p>
                    </div>
                  </div>

                  {addressLoading ? (
                    <p className="address-loading">
                      Loading your saved addresses...
                    </p>
                  ) : (
                    <>
                      {addresses.length > 0 && (
                        <div className="checkout-field saved-address-selector">
                          <label htmlFor="savedAddress">
                            Choose a Saved Address
                          </label>

                          <select
                            id="savedAddress"
                            value={selectedAddressId}
                            onChange={handleAddressSelection}
                          >
                            <option value="">
                              Enter a different address
                            </option>

                            {addresses.map((address) => (
                              <option
                                key={address.id}
                                value={address.id}
                              >
                                {address.label}
                                {address.isDefault ? ' (Default)' : ''}
                                {' — '}
                                {address.city}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {addressError && (
                        <p className="checkout-error">
                          {addressError}
                        </p>
                      )}

                      {addresses.length === 0 && !addressError && (
                        <div className="no-saved-address">
                          <span>⌖</span>
                          <div>
                            <strong>No saved addresses found</strong>
                            <p>
                              Please fill in your delivery address below.
                            </p>
                          </div>
                          <Link to="/profile">Add in Profile</Link>
                        </div>
                      )}
                    </>
                  )}

                  <div className="checkout-fields-grid">

                    <div className="checkout-field full-width">
                      <label htmlFor="address">
                        House / Flat / Building / Street *
                      </label>
                      <textarea
                        id="address"
                        name="address"
                        value={deliveryForm.address}
                        onChange={handleInputChange}
                        placeholder="Enter house number, building, street and area"
                        rows={3}
                        required
                      />
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="landmark">
                        Nearby Landmark
                      </label>
                      <input
                        id="landmark"
                        name="landmark"
                        value={deliveryForm.landmark}
                        onChange={handleInputChange}
                        placeholder="Nearby landmark (optional)"
                      />
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="city">City *</label>
                      <input
                        id="city"
                        name="city"
                        value={deliveryForm.city}
                        onChange={handleInputChange}
                        placeholder="Enter city"
                        autoComplete="address-level2"
                        required
                      />
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="state">State *</label>
                      <input
                        id="state"
                        name="state"
                        value={deliveryForm.state}
                        onChange={handleInputChange}
                        placeholder="Enter state"
                        autoComplete="address-level1"
                        required
                      />
                    </div>

                    <div className="checkout-field">
                      <label htmlFor="pincode">PIN Code *</label>
                      <input
                        id="pincode"
                        name="pincode"
                        value={deliveryForm.pincode}
                        onChange={handleInputChange}
                        placeholder="6-digit PIN code"
                        maxLength={6}
                        pattern="[0-9]{6}"
                        autoComplete="postal-code"
                        required
                      />
                    </div>

                  </div>
                </div>

                {/* DELIVERY PREFERENCES */}
                <div className="checkout-form-card">
                  <div className="checkout-card-heading">
                    <span className="checkout-step-number">03</span>
                    <div>
                      <h3>Delivery Preferences</h3>
                      <p>Anything special we should know?</p>
                    </div>
                  </div>

                  <div className="checkout-fields-grid">

                    <div className="checkout-field full-width">
                      <label htmlFor="instructions">
                        Delivery Instructions
                      </label>
                      <textarea
                        id="instructions"
                        name="instructions"
                        value={deliveryForm.instructions}
                        onChange={handleInputChange}
                        placeholder="E.g. Please call before delivery..."
                        rows={3}
                      />
                    </div>

                    <div className="checkout-field full-width">
                      <label htmlFor="giftMessage">
                        Gift Message
                      </label>
                      <textarea
                        id="giftMessage"
                        name="giftMessage"
                        value={deliveryForm.giftMessage}
                        onChange={handleInputChange}
                        placeholder="Write a special message for your loved one..."
                        rows={3}
                      />
                    </div>

                  </div>
                </div>

                {formError && (
                  <p className="checkout-form-message">
                    {formError}
                  </p>
                )}

                <Link
                  to="/products"
                  className="checkout-back-link"
                >
                  ← Continue Shopping
                </Link>

              </section>

              {/* RIGHT SIDE - PRODUCT SUMMARY */}
              <aside className="checkout-order-section">

                <div className="checkout-order-card">

                  <div className="checkout-order-heading">
                    <span>02 — YOUR SELECTION</span>
                    <h2>Order Summary</h2>
                    <p>
                      {cartCount} {cartCount === 1 ? 'item' : 'items'} in your bag
                    </p>
                  </div>

                  {/* PRODUCT LIST */}
                  <div className="checkout-product-list">
                    {cartItems.map((item) => (
                      <article
                        className="checkout-product"
                        key={item.id}
                      >
                        <Link
                          to={`/products/${item.id}`}
                          className="checkout-product-image"
                        >
                          <img src={item.image} alt={item.name} />
                        </Link>

                        <div className="checkout-product-info">
                          <Link
                            to={`/products/${item.id}`}
                            className="checkout-product-name"
                          >
                            {item.name}
                          </Link>

                          <span className="checkout-product-quantity">
                            Qty: {item.quantity}
                          </span>

                          <span className="checkout-product-single-price">
                            {formatPrice(item.price)} each
                          </span>

                          <strong className="checkout-product-total">
                            {formatPrice(item.price * item.quantity)}
                          </strong>

                          <div className="checkout-quantity-control">
                            <button
                              type="button"
                              onClick={() => decreaseQuantity(item.id)}
                              aria-label={`Decrease ${item.name} quantity`}
                            >
                              −
                            </button>

                            <span>{item.quantity}</span>

                            <button
                              type="button"
                              onClick={() => increaseQuantity(item.id)}
                              aria-label={`Increase ${item.name} quantity`}
                            >
                              +
                            </button>

                            <button
                              type="button"
                              className="checkout-remove-button"
                              onClick={() => removeFromCart(item.id)}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="checkout-clear-cart"
                    onClick={clearCart}
                  >
                    Clear Entire Cart
                  </button>

                  {/* BILL */}
                  <div className="checkout-bill">
                    <div className="checkout-bill-row">
                      <span>Products ({cartItems.length})</span>
                      <strong>{formatPrice(subtotal)}</strong>
                    </div>

                    <div className="checkout-bill-row">
                      <span>Total Quantity</span>
                      <strong>{cartCount}</strong>
                    </div>

                    <div className="checkout-bill-row">
                      <span>Delivery Charges</span>
                      <strong>
                        {deliveryCharge === 0
                          ? 'Calculated later'
                          : formatPrice(deliveryCharge)}
                      </strong>
                    </div>

                    <div className="checkout-bill-divider" />

                    <div className="checkout-grand-total">
                      <span>Grand Total</span>
                      <strong>{formatPrice(grandTotal)}</strong>
                    </div>

                    <p className="checkout-tax-note">
                      Final delivery charges will be calculated before
                      payment.
                    </p>

                    <button
                      type="submit"
                      className="checkout-place-order"
                    >
                      Place Order
                      <span>→</span>
                    </button>

                    <p className="checkout-secure-note">
                      Your order details are securely handled.
                    </p>
                  </div>

                </div>

              </aside>

            </form>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default CartPage;
