import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import StarRating from '../components/StarRating';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const ProductDetailPage = () => {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [addedMsg, setAddedMsg] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMsg, setReviewMsg] = useState('');

  const { addToCart } = useCart();
  const { isAuthenticated, user } = useAuth();

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/api/products/${slug}`);
      setProduct(res.data);
    } catch (err) {
      setError('Product not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProduct();
  }, [slug]);

  const handleAddToCart = async () => {
    try {
      setAdding(true);
      await addToCart(product.id, qty);
      setAddedMsg('Added to cart!');
      setTimeout(() => setAddedMsg(''), 3000);
    } catch (err) {
      setAddedMsg(err.response?.data?.error || 'Failed to add to cart.');
    } finally {
      setAdding(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    try {
      setSubmittingReview(true);
      await api.post('/api/reviews', { product_id: product.id, rating: reviewRating, comment: reviewComment });
      setReviewMsg('Review submitted!');
      setReviewComment('');
      await fetchProduct();
    } catch (err) {
      setReviewMsg(err.response?.data?.error || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <div className="container loading-page"><div className="spinner" /></div>;
  if (error) return <div className="container error-page"><p>{error}</p><Link to="/shop">Back to Shop</Link></div>;
  if (!product) return null;

  const imageUrl = product.image_url?.startsWith('http') ? product.image_url : `${API_URL}${product.image_url}`;
  const hasReviewed = product.reviews?.some((r) => r.user_id === user?.id);

  return (
    <div className="container product-detail-page">
      <nav className="breadcrumb">
        <Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / <Link to={`/shop?category=${product.category_slug}`}>{product.category_name}</Link> / <span>{product.name}</span>
      </nav>

      <div className="product-detail-grid">
        {/* Image */}
        <div className="product-detail-image-wrap">
          <img
            src={imageUrl}
            alt={product.name}
            className="product-detail-image"
            onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600'; }}
          />
        </div>

        {/* Info */}
        <div className="product-detail-info">
          <span className="purity-badge">{product.purity}</span>
          <h1 className="product-detail-name">{product.name}</h1>

          <div className="product-detail-rating">
            <StarRating rating={parseFloat(product.avg_rating)} size={18} />
            <span>{parseFloat(product.avg_rating).toFixed(1)} ({product.review_count} review{product.review_count !== 1 ? 's' : ''})</span>
          </div>

          <p className="product-detail-price">${parseFloat(product.price).toFixed(2)}</p>

          <p className="product-detail-desc">{product.description}</p>

          <table className="product-specs">
            <tbody>
              <tr><td>Purity</td><td>{product.purity}</td></tr>
              {product.weight_grams && <tr><td>Weight</td><td>{product.weight_grams}g</td></tr>}
              <tr><td>Category</td><td>{product.category_name}</td></tr>
              <tr><td>Availability</td><td className={product.stock_quantity > 0 ? 'in-stock' : 'out-of-stock'}>{product.stock_quantity > 0 ? `In Stock (${product.stock_quantity})` : 'Out of Stock'}</td></tr>
            </tbody>
          </table>

          {product.stock_quantity > 0 && isAuthenticated && (
            <div className="product-actions">
              <div className="qty-control">
                <button className="qty-btn" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
                <span className="qty-value">{qty}</span>
                <button className="qty-btn" onClick={() => setQty(Math.min(product.stock_quantity, qty + 1))}>+</button>
              </div>
              <button className="btn btn-primary btn-lg" onClick={handleAddToCart} disabled={adding}>
                {adding ? 'Adding...' : 'Add to Cart'}
              </button>
            </div>
          )}
          {!isAuthenticated && (
            <Link to="/login" className="btn btn-primary btn-lg">Login to Purchase</Link>
          )}
          {addedMsg && <p className="action-msg">{addedMsg}</p>}
          {product.stock_quantity === 0 && <p className="out-of-stock-text">This item is currently out of stock.</p>}
        </div>
      </div>

      {/* Reviews */}
      <section className="reviews-section">
        <h2 className="reviews-title">Customer Reviews</h2>

        {product.reviews?.length === 0 && <p className="no-reviews">No reviews yet. Be the first to review this product!</p>}

        <div className="reviews-list">
          {product.reviews?.map((r) => (
            <div key={r.id} className="review-card">
              <div className="review-header">
                <strong>{r.user_name}</strong>
                <StarRating rating={r.rating} size={14} />
                <span className="review-date">{new Date(r.created_at).toLocaleDateString()}</span>
              </div>
              {r.comment && <p className="review-comment">{r.comment}</p>}
            </div>
          ))}
        </div>

        {isAuthenticated && !hasReviewed && (
          <form className="review-form" onSubmit={handleSubmitReview}>
            <h3>Leave a Review</h3>
            <div className="form-group">
              <label>Your Rating</label>
              <StarRating rating={reviewRating} size={28} interactive onChange={setReviewRating} />
            </div>
            <div className="form-group">
              <label htmlFor="review-comment">Comment (optional)</label>
              <textarea
                id="review-comment"
                className="form-textarea"
                rows={4}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your thoughts about this product..."
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={submittingReview}>
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
            {reviewMsg && <p className="action-msg">{reviewMsg}</p>}
          </form>
        )}
        {isAuthenticated && hasReviewed && (
          <p className="reviewed-msg">You have already reviewed this product.</p>
        )}
      </section>
    </div>
  );
};

export default ProductDetailPage;
