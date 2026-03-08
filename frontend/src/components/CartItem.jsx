import { useCart } from '../context/CartContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const CartItem = ({ item }) => {
  const { removeFromCart, updateQty } = useCart();

  const imageUrl = item.image_url?.startsWith('http')
    ? item.image_url
    : `${API_URL}${item.image_url}`;

  return (
    <div className="cart-item">
      <img
        src={imageUrl}
        alt={item.name}
        className="cart-item-image"
        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=200'; }}
      />
      <div className="cart-item-info">
        <h4 className="cart-item-name">{item.name}</h4>
        <p className="cart-item-purity">{item.purity}</p>
        <p className="cart-item-price">${parseFloat(item.price).toFixed(2)}</p>
      </div>
      <div className="cart-item-qty">
        <button
          className="qty-btn"
          onClick={() => item.quantity > 1 ? updateQty(item.id, item.quantity - 1) : removeFromCart(item.id)}
          aria-label="Decrease quantity"
        >
          −
        </button>
        <span className="qty-value">{item.quantity}</span>
        <button
          className="qty-btn"
          onClick={() => updateQty(item.id, item.quantity + 1)}
          disabled={item.quantity >= item.stock_quantity}
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>
      <div className="cart-item-subtotal">
        ${(parseFloat(item.price) * item.quantity).toFixed(2)}
      </div>
      <button className="cart-item-remove" onClick={() => removeFromCart(item.id)} aria-label="Remove item">
        &times;
      </button>
    </div>
  );
};

export default CartItem;
