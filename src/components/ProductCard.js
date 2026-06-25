import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from './Toast';
import './ProductCard.css';

// Deterministic placeholder color/initial based on product name,
// since this demo catalog doesn't store image URLs
function swatchFor(name) {
  const palette = ['#C1572D', '#1F3A2E', '#E89A6C', '#6B6557', '#2E5240'];
  const idx = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % palette.length;
  return palette[idx];
}

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { user } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();

  const handleAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      showToast('Sign in to add items to your cart');
      navigate('/login');
      return;
    }

    try {
      await addItem(product, 1);
      showToast(`Added ${product.name} to cart`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not add to cart');
    }
  };

  const outOfStock = product.stockQty <= 0;

  return (
    <Link to={`/products/${product.id}`} className="product-card">
      <div className="product-card-image" style={{ background: swatchFor(product.name) }}>
        <span>{product.name.charAt(0).toUpperCase()}</span>
      </div>
      <div className="product-card-body">
        <span className="eyebrow">{product.categoryName}</span>
        <h3 className="product-card-title">{product.name}</h3>
        <div className="product-card-footer">
          <span className="product-card-price">₹{product.price.toFixed(2)}</span>
          <button
            className="btn btn-clay product-card-add"
            onClick={handleAdd}
            disabled={outOfStock}
          >
            {outOfStock ? 'Sold out' : 'Add'}
          </button>
        </div>
      </div>
    </Link>
  );
}
