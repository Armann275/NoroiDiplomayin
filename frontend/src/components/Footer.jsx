import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <h3>Silver &amp; Co.</h3>
          <p>Handcrafted sterling silver jewelry for every occasion. Every piece tells a story.</p>
        </div>
        <div className="footer-links">
          <h4>Shop</h4>
          <ul>
            <li><Link to="/shop?category=rings">Rings</Link></li>
            <li><Link to="/shop?category=necklaces">Necklaces</Link></li>
            <li><Link to="/shop?category=bracelets">Bracelets</Link></li>
            <li><Link to="/shop?category=earrings">Earrings</Link></li>
          </ul>
        </div>
        <div className="footer-links">
          <h4>Account</h4>
          <ul>
            <li><Link to="/login">Login</Link></li>
            <li><Link to="/register">Register</Link></li>
            <li><Link to="/orders">Order History</Link></li>
            <li><Link to="/profile">Profile</Link></li>
          </ul>
        </div>
        <div className="footer-links">
          <h4>Info</h4>
          <ul>
            <li><span>Free shipping over $100</span></li>
            <li><span>925 Sterling Silver</span></li>
            <li><span>30-day returns</span></li>
            <li><span>support@silverandco.com</span></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} Silver &amp; Co. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
