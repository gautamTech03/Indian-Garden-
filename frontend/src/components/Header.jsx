
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import '../styles/Header.css';

function Header() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigate = useNavigate();

  const { cartCount } = useCart();
  const { isLoggedIn, user, logout } = useAuth();

  const suggestions = [
    'Roses',
    'Lilies',
    'Orchids',
    'Tulips',
    'Sunflowers',
    'Birthday Flowers',
    'Anniversary Flowers',
  ];

  const filteredSuggestions = suggestions.filter((item) =>
    item.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleSearch = (e) => {
    e.preventDefault();

    if (!searchText.trim()) return;

    navigate(
      `/products?search=${encodeURIComponent(searchText.trim())}`
    );

    setSearchOpen(false);
    setSearchText('');
  };

  const handleLogout = () => {
    logout();
    setAccountOpen(false);
    navigate('/');
  };

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link
          to="/home"
          className="header-logo"
          aria-label="Indian Garden home"
        >
          <span className="header-logo-icon">✿</span>
          <span>Indian Garden</span>
        </Link>

        <Navbar
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
        />

        <div className="header-actions">
          {/* SEARCH */}
          <div className="header-search">
            <button
              type="button"
              className="header-icon-button"
              aria-label="Search flowers"
              aria-expanded={searchOpen}
              onClick={() => {
                setSearchOpen(!searchOpen);
                setAccountOpen(false);
              }}
            >
              <span aria-hidden="true">⌕</span>
            </button>

            {searchOpen && (
              <div className="search-panel">
                <form onSubmit={handleSearch}>
                  <input
                    type="search"
                    placeholder="Search flowers..."
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    autoFocus
                    aria-label="Search flowers"
                  />

                  <button type="submit">Search</button>
                </form>

                {searchText && (
                  <div className="search-suggestions">
                    <span className="suggestion-heading">
                      Suggestions
                    </span>

                    {filteredSuggestions.length > 0 ? (
                      filteredSuggestions.map((item) => (
                        <button
                          type="button"
                          key={item}
                          onClick={() => {
                            navigate(
                              `/products?search=${encodeURIComponent(item)}`
                            );

                            setSearchOpen(false);
                            setSearchText('');
                          }}
                        >
                          {item}
                        </button>
                      ))
                    ) : (
                      <p>No matching suggestions</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* CUSTOMER ACCOUNT */}
          <div className="account-wrapper">
            <button
              type="button"
              className="header-icon-button account-button"
              aria-label="My account"
              aria-expanded={accountOpen}
              onClick={() => {
                setAccountOpen(!accountOpen);
                setSearchOpen(false);
              }}
            >
              <span aria-hidden="true">♙</span>
            </button>

            {accountOpen && (
              <div className="account-dropdown">
                {isLoggedIn ? (
                  <>
                    <p>
                      Welcome, {user?.name || 'Customer'}!
                    </p>

                    <Link
                      to="/profile"
                      onClick={() => setAccountOpen(false)}
                    >
                      My Profile
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <p>Welcome to Indian Garden</p>

                    <Link
                      to="/"
                      onClick={() => setAccountOpen(false)}
                    >
                      Login
                    </Link>

                    <Link
                      to="/"
                      onClick={() => setAccountOpen(false)}
                    >
                      Register
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          {/* SHOPPING CART */}
          <Link
            to="/cart"
            className="header-cart"
            aria-label={`Shopping cart, ${cartCount} items`}
          >
            <span aria-hidden="true">♧</span>
            <span className="cart-count">{cartCount}</span>
          </Link>

          {/* MOBILE MENU */}
          <button
            type="button"
            className="mobile-menu-button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
