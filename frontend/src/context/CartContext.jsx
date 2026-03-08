import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [subtotal, setSubtotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCartItems([]);
      setSubtotal(0);
      return;
    }
    try {
      setLoading(true);
      const res = await api.get('/api/cart');
      setCartItems(res.data.items || []);
      setSubtotal(res.data.subtotal || 0);
    } catch (err) {
      console.error('Fetch cart error:', err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    await api.post('/api/cart', { product_id: productId, quantity });
    await fetchCart();
  };

  const removeFromCart = async (itemId) => {
    await api.delete(`/api/cart/${itemId}`);
    await fetchCart();
  };

  const updateQty = async (itemId, quantity) => {
    await api.put(`/api/cart/${itemId}`, { quantity });
    await fetchCart();
  };

  const clearCart = async () => {
    await api.delete('/api/cart');
    setCartItems([]);
    setSubtotal(0);
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{ cartItems, subtotal, loading, cartCount, addToCart, removeFromCart, updateQty, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
