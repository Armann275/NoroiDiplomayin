import { Link } from 'react-router-dom';
import CartItem from '../components/CartItem';
import { useCart } from '../context/CartContext';

const CartPage = () => {
  const { cartItems, subtotal, loading } = useCart();

  const shipping = subtotal >= 100 ? 0 : 9.99;
  const total = (subtotal + shipping).toFixed(2);

  if (loading) return <div className="container loading-page"><div className="spinner" /></div>;

  return (
    <div className="container cart-page">
      <h1 className="page-title">Shopping Cart</h1>

      {cartItems.length === 0 ? (
        <div className="empty-cart">
          <p>Your cart is empty.</p>
          <Link to="/shop" className="btn btn-primary">Browse Products</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items-list">
            <div className="cart-items-header">
              <span>Product</span>
              <span>Quantity</span>
              <span>Total</span>
            </div>
            {cartItems.map((item) => (
              <CartItem key={item.id} item={item} />
            ))}
          </div>

          <aside className="cart-summary">
            <h3 className="summary-title">Order Summary</h3>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
            </div>
            {subtotal < 100 && (
              <p className="free-shipping-note">Add ${(100 - subtotal).toFixed(2)} more for free shipping!</p>
            )}
            <div className="summary-row summary-total">
              <span>Total</span>
              <span>${total}</span>
            </div>
            <Link to="/checkout" className="btn btn-primary btn-block">
              Proceed to Checkout
            </Link>
            <Link to="/shop" className="btn btn-outline btn-block">Continue Shopping</Link>
          </aside>
        </div>
      )}
    </div>
  );
};

export default CartPage;
