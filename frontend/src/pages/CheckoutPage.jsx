import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const CheckoutPage = () => {
  const { cartItems, subtotal, fetchCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    shipping_name: user?.name || '',
    shipping_email: user?.email || '',
    shipping_address: '',
    shipping_city: '',
    shipping_zip: '',
    shipping_country: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const shipping = subtotal >= 100 ? 0 : 9.99;
  const total = (subtotal + shipping).toFixed(2);

  const validate = () => {
    const e = {};
    if (!form.shipping_name.trim()) e.shipping_name = 'Full name is required.';
    if (!form.shipping_email.trim()) e.shipping_email = 'Email is required.';
    if (!form.shipping_address.trim()) e.shipping_address = 'Address is required.';
    if (!form.shipping_city.trim()) e.shipping_city = 'City is required.';
    if (!form.shipping_zip.trim()) e.shipping_zip = 'ZIP code is required.';
    if (!form.shipping_country.trim()) e.shipping_country = 'Country is required.';
    return e;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    try {
      setSubmitting(true);
      setServerError('');
      const res = await api.post('/api/orders', form);
      await fetchCart();
      navigate(`/order-confirmation/${res.data.orderId}`, { state: { total: res.data.total_amount } });
    } catch (err) {
      setServerError(err.response?.data?.error || 'Failed to place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="container loading-page">
        <p>Your cart is empty. <a href="/shop">Go shopping</a></p>
      </div>
    );
  }

  return (
    <div className="container checkout-page">
      <h1 className="page-title">Checkout</h1>

      <div className="checkout-layout">
        {/* Form */}
        <form className="checkout-form" onSubmit={handleSubmit} noValidate>
          <h2 className="checkout-section-title">Shipping Information</h2>

          {[
            { name: 'shipping_name', label: 'Full Name', type: 'text' },
            { name: 'shipping_email', label: 'Email Address', type: 'email' },
            { name: 'shipping_address', label: 'Street Address', type: 'text' },
            { name: 'shipping_city', label: 'City', type: 'text' },
            { name: 'shipping_zip', label: 'ZIP / Postal Code', type: 'text' },
            { name: 'shipping_country', label: 'Country', type: 'text' },
          ].map(({ name, label, type }) => (
            <div className="form-group" key={name}>
              <label htmlFor={name}>{label}</label>
              <input
                type={type}
                id={name}
                name={name}
                value={form[name]}
                onChange={handleChange}
                className={`form-input ${errors[name] ? 'input-error' : ''}`}
              />
              {errors[name] && <span className="form-error">{errors[name]}</span>}
            </div>
          ))}

          {serverError && <p className="server-error">{serverError}</p>}

          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
            {submitting ? 'Placing Order...' : `Place Order — $${total}`}
          </button>
        </form>

        {/* Order Summary */}
        <aside className="checkout-summary">
          <h2 className="checkout-section-title">Your Order</h2>
          {cartItems.map((item) => (
            <div key={item.id} className="checkout-item">
              <img
                src={item.image_url?.startsWith('http') ? item.image_url : `${import.meta.env.VITE_API_URL}${item.image_url}`}
                alt={item.name}
                className="checkout-item-image"
                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=100'; }}
              />
              <div className="checkout-item-info">
                <p className="checkout-item-name">{item.name}</p>
                <p className="checkout-item-qty">Qty: {item.quantity}</p>
              </div>
              <span className="checkout-item-price">${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className="checkout-totals">
            <div className="summary-row"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
            <div className="summary-row"><span>Shipping</span><span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span></div>
            <div className="summary-row summary-total"><span>Total</span><span>${total}</span></div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CheckoutPage;
