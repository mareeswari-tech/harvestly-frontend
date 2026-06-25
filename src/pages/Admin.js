import React, { useEffect, useState } from 'react';
import { productService, categoryService } from '../services/productService';
import { useToast } from '../components/Toast';
import './Admin.css';

const emptyForm = { name: '', description: '', price: '', stockQty: '', categoryId: '' };

export default function Admin() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [newCategory, setNewCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const showToast = useToast();

  const loadData = () => {
    productService.getAll(0, 50).then((res) => setProducts(res.data.content || []));
    categoryService.getAll().then((res) => setCategories(res.data || []));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    const payload = {
      name: form.name,
      description: form.description,
      price: parseFloat(form.price),
      stockQty: parseInt(form.stockQty, 10),
      categoryId: parseInt(form.categoryId, 10),
    };

    try {
      if (editingId) {
        await productService.update(editingId, payload);
        showToast('Product updated');
      } else {
        await productService.create(payload);
        showToast('Product created');
      }
      resetForm();
      loadData();
    } catch (err) {
      const data = err.response?.data;
      setErrors(data?.errors || { _general: data?.message || 'Something went wrong' });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description || '',
      price: String(product.price),
      stockQty: String(product.stockQty),
      categoryId: String(product.categoryId),
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product? This cannot be undone.')) return;
    await productService.remove(id);
    showToast('Product deleted');
    loadData();
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    await categoryService.create(newCategory.trim());
    setNewCategory('');
    loadData();
  };

  return (
    <div className="container admin-page">
      <span className="eyebrow">Admin</span>
      <h1>Manage catalog</h1>

      <div className="admin-layout">
        <div className="card admin-form">
          <form onSubmit={handleSubmit}>
            <h3>{editingId ? 'Edit product' : 'Add a product'}</h3>

            {errors._general && <div className="auth-error">{errors._general}</div>}

            <div className="field">
              <label>Name</label>
              <input value={form.name} onChange={(e) => handleChange('name', e.target.value)} required />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>

            <div className="field">
              <label>Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => handleChange('description', e.target.value)}
              />
            </div>

            <div className="admin-form-row">
              <div className="field">
                <label>Price (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => handleChange('price', e.target.value)}
                  required
                />
                {errors.price && <span className="field-error">{errors.price}</span>}
              </div>
              <div className="field">
                <label>Stock qty</label>
                <input
                  type="number"
                  value={form.stockQty}
                  onChange={(e) => handleChange('stockQty', e.target.value)}
                  required
                />
                {errors.stockQty && <span className="field-error">{errors.stockQty}</span>}
              </div>
            </div>

            <div className="field">
              <label>Category</label>
              <select
                value={form.categoryId}
                onChange={(e) => handleChange('categoryId', e.target.value)}
                required
              >
                <option value="">Select a category…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              {errors.categoryId && <span className="field-error">{errors.categoryId}</span>}
            </div>

            <div className="admin-form-actions">
              <button className="btn btn-primary" disabled={loading}>
                {editingId ? 'Save changes' : 'Add product'}
              </button>
              {editingId && (
                <button type="button" className="btn btn-outline" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>

          <hr className="admin-divider" />

          <h3>Add a category</h3>
          <form className="admin-category-form" onSubmit={handleAddCategory}>
            <input
              placeholder="e.g. Pantry"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
            />
            <button className="btn btn-outline" type="submit">Add</button>
          </form>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.categoryName}</td>
                  <td className="mono">₹{p.price.toFixed(2)}</td>
                  <td className="mono">{p.stockQty}</td>
                  <td className="admin-table-actions">
                    <button onClick={() => handleEdit(p)}>Edit</button>
                    <button onClick={() => handleDelete(p.id)} className="admin-delete">Delete</button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr><td colSpan={5} className="empty-state">No products yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
