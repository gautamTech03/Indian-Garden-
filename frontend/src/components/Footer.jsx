
import { Link } from 'react-router-dom';
import '../styles/Footer.css';

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link to="/home" className="footer-logo">
            Indian <span>Garden</span>
            <small>FLOWERS · MOMENTS · MEMORIES</small>
          </Link>

          <p>
            Every flower tells a story. We bring thoughtful blooms
            and beautiful floral moments a little closer to you.
          </p>

          <span className="footer-flower">✿</span>
        </div>

        <div className="footer-column">
          <h3>Explore</h3>
          <Link to="/home">Home</Link>
          <Link to="/products">Shop Flowers</Link>
          <Link to="/custom-bouquet">Custom Bouquet</Link>
          <Link to="/about">Our Story</Link>
          <Link to="/contact">Contact Us</Link>
        </div>

        <div className="footer-column">
          <h3>Get in Touch</h3>

          <a href="mailto:gautamdakuawork247@gmail.com">
            gautamdakuawork247@gmail.com
          </a>

          <a href="tel:+918779162945">
            +91 87791 62945
          </a>

          <a
            href="https://wa.me/918779162945"
            target="_blank"
            rel="noreferrer"
          >
            Chat on WhatsApp
          </a>

          <span>Mumbai, India</span>
        </div>

        <div className="footer-column footer-hours">
          <h3>We're Here For You</h3>
          <p>
            Have a question or a special request?
            We'd be happy to help.
          </p>
          <span>Monday – Saturday</span>
          <strong>8:00 AM – 7:00 PM</strong>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Indian Garden. All rights reserved.</p>
        <span>Made with love, one bloom at a time. ✿</span>
      </div>
    </footer>
  );
}

export default Footer;
