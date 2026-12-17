
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/Navbar.css';

const CATEGORY_API = 'http://localhost:5000/api/categories';

function Navbar({ mobileOpen, setMobileOpen }) {
  const [activeDropdown, setActiveDropdown] = useState('');
  const [flowerCategories, setFlowerCategories] = useState([]);
  const [occasionCategories, setOccasionCategories] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(CATEGORY_API);

        if (!response.ok) {
          throw new Error('Failed to fetch categories');
        }

        const data = await response.json();
        const categories = data.categories || [];

        setFlowerCategories(
          categories.filter((category) => category.type === 'FLOWER_TYPE')
        );

        setOccasionCategories(
          categories.filter((category) => category.type === 'OCCASION')
        );
      } catch (error) {
        console.error('Error loading navigation categories:', error);
      }
    };

    fetchCategories();
  }, []);

  const closeMenu = () => {
    setActiveDropdown('');
    setMobileOpen(false);
  };

  const createCategoryLink = (category, type) =>
    `/products?${type}=${encodeURIComponent(category.name)}`;

  return (
    <nav
      className={`main-navigation ${mobileOpen ? 'mobile-open' : ''}`}
      aria-label="Main navigation"
    >
      <Link to="/home" onClick={closeMenu} className="nav-link">
        Home
      </Link>

      <div
        className="nav-dropdown"
        onMouseEnter={() => setActiveDropdown('flowers')}
        onMouseLeave={() => setActiveDropdown('')}
      >
        <button
          type="button"
          className="nav-link dropdown-trigger"
          aria-expanded={activeDropdown === 'flowers'}
          onClick={() =>
            setActiveDropdown(
              activeDropdown === 'flowers' ? '' : 'flowers'
            )
          }
        >
          Shop Flowers <span className="dropdown-arrow">⌄</span>
        </button>

        <div
          className={`dropdown-menu ${
            activeDropdown === 'flowers' ? 'dropdown-visible' : ''
          }`}
        >
          {flowerCategories.map((category) => (
            <Link
              key={category.id}
              to={createCategoryLink(category, 'category')}
              onClick={closeMenu}
            >
              {category.name}
            </Link>
          ))}
        </div>
      </div>

      <div
        className="nav-dropdown"
        onMouseEnter={() => setActiveDropdown('occasions')}
        onMouseLeave={() => setActiveDropdown('')}
      >
        <button
          type="button"
          className="nav-link dropdown-trigger"
          aria-expanded={activeDropdown === 'occasions'}
          onClick={() =>
            setActiveDropdown(
              activeDropdown === 'occasions' ? '' : 'occasions'
            )
          }
        >
          Occasions <span className="dropdown-arrow">⌄</span>
        </button>

        <div
          className={`dropdown-menu ${
            activeDropdown === 'occasions' ? 'dropdown-visible' : ''
          }`}
        >
          {occasionCategories.map((occasion) => (
            <Link
              key={occasion.id}
              to={createCategoryLink(occasion, 'occasion')}
              onClick={closeMenu}
            >
              {occasion.name}
            </Link>
          ))}
        </div>
      </div>

      <Link
        to="/custom-bouquet"
        onClick={closeMenu}
        className="nav-link"
      >
        Custom Bouquet
      </Link>

      <Link to="/about" onClick={closeMenu} className="nav-link">
        About Us
      </Link>

      <Link to="/contact" onClick={closeMenu} className="nav-link">
        Contact Us
      </Link>
    </nav>
  );
}

export default Navbar;
