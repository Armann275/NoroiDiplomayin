import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import ProductGrid from '../components/ProductGrid';

const categories = [
  { name: 'Rings', slug: 'rings', image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&auto=format' },
  { name: 'Necklaces', slug: 'necklaces', image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&auto=format' },
  { name: 'Bracelets', slug: 'bracelets', image: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=400&auto=format' },
  { name: 'Earrings', slug: 'earrings', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&auto=format' },
];

const HomePage = () => {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    api.get('/api/products/featured')
      .then((res) => setFeatured(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <p className="hero-eyebrow">Handcrafted with Love</p>
          <h1 className="hero-title">Timeless Silver<br />Jewelry</h1>
          <p className="hero-subtitle">Each piece tells a story. Discover our collection of 925 sterling silver jewelry, crafted by hand for those who appreciate true artistry.</p>
          <div className="hero-actions">
            <Link to="/shop" className="btn btn-primary btn-lg">Shop Collection</Link>
            <Link to="/shop?category=rings" className="btn btn-outline btn-lg">View Rings</Link>
          </div>
        </div>
        <div className="hero-image-wrap">
          <img
            src="https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&auto=format"
            alt="Silver jewelry collection"
            className="hero-image"
          />
        </div>
      </section>

      {/* Categories */}
      <section className="section">
        <div className="container">
          <h2 className="section-title">Shop by Category</h2>
          <div className="category-grid">
            {categories.map((cat) => (
              <Link key={cat.slug} to={`/shop?category=${cat.slug}`} className="category-card">
                <img src={cat.image} alt={cat.name} loading="lazy" />
                <div className="category-card-overlay">
                  <span>{cat.name}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section section-alt">
        <div className="container">
          <h2 className="section-title">Featured Pieces</h2>
          <p className="section-subtitle">Our most beloved handcrafted designs</p>
          <ProductGrid products={featured} loading={loading} />
          <div className="section-cta">
            <Link to="/shop" className="btn btn-outline">View All Products</Link>
          </div>
        </div>
      </section>

      {/* Why Us */}
      <section className="section">
        <div className="container">
          <h2 className="section-title">Why Silver &amp; Co.</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">✦</div>
              <h3>925 Sterling Silver</h3>
              <p>Every piece is crafted from genuine 925 sterling silver, hallmarked and certified for quality you can trust.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">◈</div>
              <h3>Handcrafted</h3>
              <p>Our artisans hand-craft each piece with meticulous attention to detail, ensuring uniqueness and quality in every order.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">◻</div>
              <h3>Free Shipping</h3>
              <p>Enjoy free shipping on all orders over $100. All items are carefully packaged in our signature gift boxes.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">◇</div>
              <h3>30-Day Returns</h3>
              <p>Not completely satisfied? Return any item within 30 days for a full refund — no questions asked.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="section newsletter-section">
        <div className="container newsletter-inner">
          <div>
            <h2 className="newsletter-title">Stay in the Loop</h2>
            <p className="newsletter-sub">Be the first to know about new collections, exclusive offers, and artisan stories.</p>
          </div>
          {subscribed ? (
            <p className="newsletter-success">Thank you for subscribing!</p>
          ) : (
            <form
              className="newsletter-form"
              onSubmit={(e) => { e.preventDefault(); setSubscribed(true); }}
            >
              <input
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="newsletter-input"
              />
              <button type="submit" className="btn btn-primary">Subscribe</button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
