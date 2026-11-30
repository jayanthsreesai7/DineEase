import { Link } from 'react-router-dom';
import { FiMail, FiMapPin, FiPhone } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="footer" id="contact">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link to="/" className="brand-logo brand-logo-light">
            <span className="brand-mark">DE</span>
            <span className="brand-text">
              Dine<strong>Ease</strong>
            </span>
          </Link>
          <p className="footer-desc">
            Discover curated local kitchens, track every course from chef pan to
            doorstep in real time, and enjoy effortless restaurant management.
          </p>
        </div>

        <div>
          <h4>Explore</h4>
          <ul>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/restaurants">Browse Restaurants</Link>
            </li>
            <li>
              <a href="/#offers">Special Offers</a>
            </li>
            <li>
              <a href="/#about">About DineEase</a>
            </li>
          </ul>
        </div>

        <div>
          <h4>Portals</h4>
          <ul>
            <li>
              <Link to="/profile">Customer Account</Link>
            </li>
            <li>
              <Link to="/cart">Your Cart</Link>
            </li>
            <li>
              <Link to="/admin">Restaurant Admin</Link>
            </li>
            <li>
              <Link to="/kitchen">Kitchen Display</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4>Contact Us</h4>
          <ul className="contact-list">
            <li>
              <FiMapPin /> 100 Feet Road, Indiranagar, Bengaluru
            </li>
            <li>
              <FiPhone /> +91 80 4123 9800
            </li>
            <li>
              <FiMail /> support@dineease.com
            </li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>&copy; {new Date().getFullYear()} DineEase. All rights reserved.</p>
          <p>Built with the MERN Stack &amp; Socket.IO</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
