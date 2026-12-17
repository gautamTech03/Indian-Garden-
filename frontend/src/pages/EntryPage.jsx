
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/EntryPage.css';

function EntryPage() {
  const [activeTab, setActiveTab] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Admin popup states
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [adminMessage, setAdminMessage] = useState('');
  const [isAdminLoading, setIsAdminLoading] = useState(false);

  const navigate = useNavigate();

  // CUSTOMER LOGIN AND REGISTRATION
  const handleSubmit = async (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const email = form.email.value.trim();
    const password = form.password.value;

    try {
      setIsLoading(true);
      setMessage('');

      if (activeTab === 'login') {
        const response = await fetch(
          'http://localhost:5000/api/auth/login',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          setMessage(data.message || 'Login failed. Please try again.');
          return;
        }

        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));

        navigate('/home');
        return;
      }

      if (activeTab === 'signup') {
        const name = form.fullName.value.trim();
        const confirmPassword = form.confirmPassword.value;

        if (password !== confirmPassword) {
          setMessage('Your passwords do not match.');
          return;
        }

        const response = await fetch(
          'http://localhost:5000/api/auth/register',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              name,
              email,
              password,
            }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          setMessage(data.message || 'Registration failed.');
          return;
        }

        setActiveTab('login');
        setShowPassword(false);
        setMessage('Account created successfully! Please log in.');
      }
    } catch (error) {
      console.error('Authentication error:', error);
      setMessage('Unable to connect to the server. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // ADMIN LOGIN
  const handleAdminLogin = async (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const email = form.adminEmail.value.trim();
    const password = form.adminPassword.value;

    try {
      setIsAdminLoading(true);
      setAdminMessage('');

      const response = await fetch(
        'http://localhost:5000/api/admin/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setAdminMessage(
          data.message || 'Invalid admin email or password.'
        );
        return;
      }

      // Store admin credentials separately from customer credentials.
      localStorage.setItem('adminToken', data.token);
      localStorage.setItem('admin', JSON.stringify(data.admin));

      setShowAdminModal(false);
      navigate('/admin/dashboard');
    } catch (error) {
      console.error('Admin login error:', error);
      setAdminMessage(
        'Unable to connect to the server. Please try again.'
      );
    } finally {
      setIsAdminLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setMessage('');
    setShowPassword(false);
  };

  const openAdminModal = () => {
    setAdminMessage('');
    setShowAdminPassword(false);
    setShowAdminModal(true);
  };

  const closeAdminModal = () => {
    if (isAdminLoading) return;

    setShowAdminModal(false);
    setAdminMessage('');
    setShowAdminPassword(false);
  };

  const handleImageError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src =
      'https://images.unsplash.com/photo-1520763185298-1b434c919102?auto=format&fit=crop&w=1600&q=90';
  };

  return (
    <main className="entry-page">
      <section className="entry-left">
        <Link to="/" className="brand-logo">
          <span className="brand-flower">✿</span>
          <span>Indian Garden</span>
        </Link>

        <div className="auth-container">
          <div className="welcome-text">
            <span className="welcome-label">
              A LITTLE BLOOM OF HAPPINESS
            </span>

            <h1>
              Welcome to
              <br />
              <span>Indian Garden.</span>
            </h1>

            <p>
              Bring nature closer to your heart.
              Find the perfect flowers for every moment.
            </p>
          </div>

          <div className="auth-tabs">
            <button
              type="button"
              className={activeTab === 'login' ? 'active' : ''}
              onClick={() => handleTabChange('login')}
            >
              Login
            </button>

            <button
              type="button"
              className={activeTab === 'signup' ? 'active' : ''}
              onClick={() => handleTabChange('signup')}
            >
              Create Account
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {activeTab === 'signup' && (
              <>
                <div className="form-group">
                  <label htmlFor="fullName">Full Name</label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    placeholder="Your full name"
                    autoComplete="name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Phone Number</label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="Your phone number"
                    autoComplete="tel"
                    required
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email"
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>

              <div className="password-wrapper">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  minLength={8}
                  autoComplete={
                    activeTab === 'login'
                      ? 'current-password'
                      : 'new-password'
                  }
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {activeTab === 'signup' && (
              <div className="form-group">
                <label htmlFor="confirmPassword">
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  placeholder="Confirm your password"
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
              </div>
            )}

            {activeTab === 'login' && (
              <div className="forgot-link">
                <Link to="/forgot-password">
                  Forgot password?
                </Link>
              </div>
            )}

            {message && (
              <p className="form-message" role="status">
                {message}
              </p>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={isLoading}
            >
              {isLoading
                ? 'Please wait...'
                : activeTab === 'login'
                  ? 'Login to Account'
                  : 'Create Account'}
            </button>
          </form>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          <button
            type="button"
            className="google-login"
            onClick={() =>
              setMessage(
                'Google login will be connected in a later step.'
              )
            }
          >
            <span className="google-letter">G</span>
            Continue with Google
          </button>

          {/* ADMIN LOGIN */}
          <div className="admin-login-option">
            <span>Are you an administrator?</span>

            <button
              type="button"
              onClick={openAdminModal}
            >
              Admin Login →
            </button>
          </div>
        </div>

        <p className="bottom-note">
          Made with love, inspired by nature.
        </p>
      </section>

      <section className="entry-right">
        <img
          src="https://i.pinimg.com/736x/8d/71/5f/8d715fbd746c71081a4a5c4c499fc05f.jpg"
          alt="Indian Garden Bouquet"
          className="entry-bouquet"
          onError={handleImageError}
        />
      </section>

      {/* ADMIN LOGIN POPUP */}
      {showAdminModal && (
        <div
          className="admin-modal-overlay"
          onClick={closeAdminModal}
        >
          <div
            className="admin-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="admin-modal-close"
              onClick={closeAdminModal}
              aria-label="Close admin login"
              disabled={isAdminLoading}
            >
              ×
            </button>

            <div className="admin-modal-icon">✿</div>

            <span className="admin-modal-label">
              INDIAN GARDEN
            </span>

            <h2 id="admin-modal-title">
              Admin <span>Login</span>
            </h2>

            <p className="admin-modal-description">
              Sign in with your authorized administrator credentials.
            </p>

            <form
              className="admin-login-form"
              onSubmit={handleAdminLogin}
            >
              <div className="form-group">
                <label htmlFor="adminEmail">
                  Admin Email Address
                </label>

                <input
                  id="adminEmail"
                  name="adminEmail"
                  type="email"
                  placeholder="Enter admin email"
                  autoComplete="username"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="adminPassword">
                  Admin Password
                </label>

                <div className="password-wrapper">
                  <input
                    id="adminPassword"
                    name="adminPassword"
                    type={showAdminPassword ? 'text' : 'password'}
                    placeholder="Enter admin password"
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowAdminPassword(!showAdminPassword)
                    }
                  >
                    {showAdminPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              {adminMessage && (
                <p className="admin-form-message" role="alert">
                  {adminMessage}
                </p>
              )}

              <button
                type="submit"
                className="admin-submit-button"
                disabled={isAdminLoading}
              >
                {isAdminLoading
                  ? 'Verifying...'
                  : 'Login as Administrator'}
              </button>
            </form>

            <p className="admin-modal-footer">
              Authorized administrators only
            </p>
          </div>
        </div>
      )}
    </main>
  );
}

export default EntryPage;
