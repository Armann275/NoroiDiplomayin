import { useState, useEffect } from 'react';
import api from '../api/axios';

export const useProducts = (params = {}) => {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.get('/api/products', { params });
        if (!cancelled) {
          setProducts(res.data.products);
          setPagination(res.data.pagination);
        }
      } catch (err) {
        if (!cancelled) setError(err.response?.data?.error || 'Failed to load products.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchProducts();
    return () => { cancelled = true; };
  }, [JSON.stringify(params)]);

  return { products, pagination, loading, error };
};
