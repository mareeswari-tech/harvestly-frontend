import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { productService } from '../services/productService';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import './ProductDetail.css';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addItem } = useCart();
  const { user } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    productService
      .getById(id)
      .then((res) => setProduct(res.data))
      .catch(() => setError('Product not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="container empty-state">Loading…</div>;
  if (error || !product) {
    return (
      <div className="container empty-state">
        <p>{error || 'Something went wrong.'}</p>
        <Link to="/products" className="btn btn-outline" style={{ marginTop: '1rem' }}>
          Back to shop
        </Link>
      </div>
    );
  }

  const outOfStock = product.stockQty <= 0;

  const handleAdd = async () => {
    if (!user) {
      showToast('Sign in to add items to your cart');
      navigate('/login');
      return;
    }
    try {
      await addItem(product, quantity);
      showToast(`Added ${quantity} × ${product.name} to cart`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not add to cart');
    }
  };

  return (
    <div className="container product-detail">
      <Link to="/products" className="back-link">← Back to shop</Link>

      <div className="product-detail-layout">
        <div className="product-detail-image" style={{ background: '#1F3A2E' }}>
          <span>{product.name.charAt(0).toUpperCase()}</span>
        </div>

        <div className="product-detail-info">
          <span className="eyebrow">{product.categoryName}</span>
          <h1>{product.name}</h1>
          <p className="product-detail-price">₹{product.price.toFixed(2)}</p>

          {product.description && (
            <p className="product-detail-desc">{product.description}</p>
          )}

          <p className="product-detail-stock">
            {outOfStock ? (
              <span className="badge badge-cancelled">Out of stock</span>
            ) : product.stockQty <= 5 ? (
              <span className="badge badge-pending">Only {product.stockQty} left</span>
            ) : (
              <span className="badge badge-confirmed">In stock</span>
            )}
          </p>

          {!outOfStock && (
            <div className="product-detail-actions">
              <div className="qty-stepper">
                <button onClick={() => setQuantity((q) => Math.max(1, q - 1))}>−</button>
                <span>{quantity}</span>
                <button onClick={() => setQuantity((q) => Math.min(product.stockQty, q + 1))}>+</button>
              </div>
              <button className="btn btn-clay" onClick={handleAdd}>
                Add to cart — ₹{(product.price * quantity).toFixed(2)}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
