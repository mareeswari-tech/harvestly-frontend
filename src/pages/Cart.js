import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import './Cart.css';

export default function Cart() {
  const { items, updateQuantity, removeItem, totalPrice, loading } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="container empty-state">
        <h2>Sign in to see your cart</h2>
        <p style={{ marginTop: '0.5rem' }}>Your cart is tied to your account.</p>
        <Link to="/login?redirect=/cart" className="btn btn-clay" style={{ marginTop: '1.5rem' }}>
          Sign in
        </Link>
      </div>
    );
  }

  if (loading) {
    return <div className="container empty-state">Loading your cart…</div>;
  }

  if (items.length === 0) {
    return (
      <div className="container empty-state">
        <h2>Your cart is empty</h2>
        <p style={{ marginTop: '0.5rem' }}>Add a few things from the shop to get started.</p>
        <Link to="/products" className="btn btn-clay" style={{ marginTop: '1.5rem' }}>
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="container cart-page">
      <h1>Your cart</h1>

      <div className="cart-layout">
        <div className="cart-items">
          {items.map((item) => (
            <div className="cart-item" key={item.id}>
              <div className="cart-item-swatch">{item.productName.charAt(0).toUpperCase()}</div>
              <div className="cart-item-info">
                <p className="cart-item-name">{item.productName}</p>
                <p className="cart-item-price">
                  ₹{item.price.toFixed(2)} each
                  {item.quantity >= item.availableStock && (
                    <span style={{ color: 'var(--color-clay)', marginLeft: '0.5rem' }}>
                      (max available)
                    </span>
                  )}
                </p>
              </div>
              <div className="qty-stepper">
                <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button>
                <span>{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  disabled={item.quantity >= item.availableStock}
                >
                  +
                </button>
              </div>
              <p className="cart-item-subtotal">₹{item.subtotal.toFixed(2)}</p>
              <button className="cart-item-remove" onClick={() => removeItem(item.id)} aria-label="Remove">
                ×
              </button>
            </div>
          ))}
        </div>

        <div className="cart-summary card">
          <h3>Order summary</h3>
          <div className="cart-summary-row">
            <span>Subtotal</span>
            <span>₹{totalPrice.toFixed(2)}</span>
          </div>
          <div className="cart-summary-row">
            <span>Delivery</span>
            <span>Free</span>
          </div>
          <div className="cart-summary-row cart-summary-total">
            <span>Total</span>
            <span>₹{totalPrice.toFixed(2)}</span>
          </div>
          <button className="btn btn-clay btn-block" onClick={() => navigate('/checkout')}>
            Proceed to checkout
          </button>
        </div>
      </div>
    </div>
  );
}
