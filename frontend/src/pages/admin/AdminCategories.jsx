import { useState, useEffect } from 'react';
import api from '../../api/axios';

const EMPTY = { name: '', description: '', image_url: '' };

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchCats = () => api.get('/api/categories').then((r) => setCategories(r.data));
  useEffect(() => { fetchCats(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleEdit = (cat) => {
    setEditId(cat.id);
    setForm({ name: cat.name, description: cat.description || '', image_url: cat.image_url || '' });
    setMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setMsg('');
      if (editId) {
        await api.put(`/api/admin/categories/${editId}`, form);
      } else {
        await api.post('/api/admin/categories', form);
      }
      setMsg('Saved!');
      setForm(EMPTY);
      setEditId(null);
      await fetchCats();
    } catch (err) {
      setMsg(err.response?.data?.error || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-page">
      <h1 className="admin-title">Categories</h1>

      <div className="admin-two-col">
        <div>
          <h2>{editId ? 'Edit Category' : 'Add Category'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name *</label>
              <input name="name" value={form.name} onChange={handleChange} className="form-input" required />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} className="form-textarea" rows={3} />
            </div>
            <div className="form-group">
              <label>Image URL</label>
              <input name="image_url" value={form.image_url} onChange={handleChange} className="form-input" />
            </div>
            {msg && <p className="action-msg">{msg}</p>}
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
              {editId && <button type="button" className="btn btn-outline" onClick={() => { setEditId(null); setForm(EMPTY); }}>Cancel</button>}
            </div>
          </form>
        </div>

        <div>
          <h2>All Categories</h2>
          <table className="admin-table">
            <thead><tr><th>Name</th><th>Products</th><th>Action</th></tr></thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td>{cat.name}</td>
                  <td>{cat.product_count}</td>
                  <td>
                    <button className="btn btn-sm btn-outline" onClick={() => handleEdit(cat)}>Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminCategories;
