import { useState, useEffect } from 'react';
import api from '../../api/axios';

const EMPTY_FORM = { category_id: '', name: '', description: '', price: '', stock_quantity: '', weight_grams: '', purity: '925 Sterling Silver', image_url: '', is_featured: false, is_active: true };

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [uploading, setUploading] = useState(false);

  const fetchAll = async () => {
    const [p, c] = await Promise.all([api.get('/api/admin/products'), api.get('/api/categories')]);
    setProducts(p.data);
    setCategories(c.data);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const openCreate = () => {
    setEditProduct(null);
    setForm(EMPTY_FORM);
    setMsg('');
    setShowModal(true);
  };

  const openEdit = (product) => {
    setEditProduct(product);
    setForm({
      category_id: product.category_id || '',
      name: product.name,
      description: product.description || '',
      price: product.price,
      stock_quantity: product.stock_quantity,
      weight_grams: product.weight_grams || '',
      purity: product.purity || '925 Sterling Silver',
      image_url: product.image_url || '',
      is_featured: product.is_featured,
      is_active: product.is_active,
    });
    setMsg('');
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const data = new FormData();
    data.append('image', file);
    try {
      setUploading(true);
      const res = await api.post('/api/upload', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm((f) => ({ ...f, image_url: res.data.imageUrl }));
    } catch (err) {
      setMsg('Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setMsg('');
      if (editProduct) {
        await api.put(`/api/admin/products/${editProduct.id}`, form);
      } else {
        await api.post('/api/admin/products', form);
      }
      setMsg('Saved successfully!');
      await fetchAll();
      setTimeout(() => setShowModal(false), 800);
    } catch (err) {
      setMsg(err.response?.data?.error || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Deactivate this product?')) return;
    await api.delete(`/api/admin/products/${id}`);
    await fetchAll();
  };

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div className="admin-page">
      <div className="admin-section-header">
        <h1 className="admin-title">Products</h1>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Product</button>
      </div>

      <table className="admin-table">
        <thead>
          <tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Active</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>
                <img
                  src={p.image_url?.startsWith('http') ? p.image_url : `${import.meta.env.VITE_API_URL}${p.image_url}`}
                  alt={p.name}
                  className="admin-thumb"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </td>
              <td>{p.name}</td>
              <td>{p.category_name || '—'}</td>
              <td>${parseFloat(p.price).toFixed(2)}</td>
              <td>{p.stock_quantity}</td>
              <td>{p.is_active ? '✓' : '✗'}</td>
              <td>
                <button className="btn btn-sm btn-outline" onClick={() => openEdit(p)}>Edit</button>
                {' '}
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editProduct ? 'Edit Product' : 'Add Product'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSave} className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label>Name *</label>
                  <input name="name" value={form.name} onChange={handleChange} className="form-input" required />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select name="category_id" value={form.category_id} onChange={handleChange} className="form-input">
                    <option value="">— None —</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea name="description" value={form.description} onChange={handleChange} className="form-textarea" rows={3} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Price *</label>
                  <input type="number" name="price" value={form.price} onChange={handleChange} className="form-input" min="0" step="0.01" required />
                </div>
                <div className="form-group">
                  <label>Stock Qty</label>
                  <input type="number" name="stock_quantity" value={form.stock_quantity} onChange={handleChange} className="form-input" min="0" />
                </div>
                <div className="form-group">
                  <label>Weight (g)</label>
                  <input type="number" name="weight_grams" value={form.weight_grams} onChange={handleChange} className="form-input" min="0" step="0.01" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Purity</label>
                  <input name="purity" value={form.purity} onChange={handleChange} className="form-input" />
                </div>
                <div className="form-group">
                  <label>Image URL</label>
                  <input name="image_url" value={form.image_url} onChange={handleChange} className="form-input" placeholder="https://... or upload below" />
                </div>
              </div>
              <div className="form-group">
                <label>Upload Image</label>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="form-input" />
                {uploading && <span>Uploading...</span>}
              </div>
              <div className="form-checks">
                <label className="checkbox-label">
                  <input type="checkbox" name="is_featured" checked={form.is_featured} onChange={handleChange} />
                  Featured
                </label>
                {editProduct && (
                  <label className="checkbox-label">
                    <input type="checkbox" name="is_active" checked={form.is_active} onChange={handleChange} />
                    Active
                  </label>
                )}
              </div>
              {msg && <p className="action-msg">{msg}</p>}
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
