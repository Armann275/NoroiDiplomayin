import { Link } from 'react-router-dom';
import StarRating from './StarRating';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState(false);

  const imageUrl = product.image_url?.startsWith('http')
    ? product.image_url
    : `${API_URL}${product.image_url}`;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return;
    try {
      setAdding(true);
      await addToCart(product.id, 1);
      setToast(true);
      setTimeout(() => setToast(false), 2000);
    } catch (err) {
      console.error('Add to cart error:', err);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="product-card">
      <Link to={`/product/${product.slug}`} className="product-card-image-link">
        <img
          src={imageUrl}
          alt={product.name}
          className="product-card-image"
          loading="lazy"
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400'; }}
        />
        {product.stock_quantity === 0 && (
          <span className="out-of-stock-badge">Out of Stock</span>
        )}
      </Link>
      <div className="product-card-body">
        <p className="product-card-category">{product.category_name || product.purity}</p>
        <Link to={`/product/${product.slug}`}>
          <h3 className="product-card-name">{product.name}</h3>
        </Link>
        <div className="product-card-rating">
          <StarRating rating={parseFloat(product.avg_rating) || 0} size={13} />
          <span className="review-count">({product.review_count || 0})</span>
        </div>
        <div className="product-card-footer">
          <span className="product-price">${parseFloat(product.price).toFixed(2)}</span>
          {isAuthenticated ? (
            <button
              className="btn btn-sm btn-primary"
              onClick={handleAddToCart}
              disabled={adding || product.stock_quantity === 0}
            >
              {toast ? 'Added!' : adding ? '...' : 'Add to Cart'}
            </button>
          ) : (
            <Link to="/login" className="btn btn-sm btn-outline">Login to Buy</Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
