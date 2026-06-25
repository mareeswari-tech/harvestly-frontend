import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/orderService';
import { paymentService } from '../services/paymentService';
import { useToast } from '../components/Toast';
import './Checkout.css';

// Demo-only card fields - this is a simulated gateway, nothing here is
// transmitted anywhere or validated against a real card network.
const DEMO_CARD = { number: '4111 1111 1111 1111', expiry: '12/29', cvv: '123' };

export default function Checkout() {
  const { items, totalPrice, refreshCart } = useCart();
  const { user } = useAuth();
  const [stage, setStage] = useState('review'); // review -> paying -> success
  const [error, setError] = useState(null);
  const [placedOrder, setPlacedOrder] = useState(null);
  const showToast = useToast();

  const handlePay = async () => {
    setStage('paying');
    setError(null);

    try {
      // Step 1: create the order on our backend (decrements stock, status PENDING)
      const { data: order } = await orderService.placeOrder();

      // Step 2: ask our backend to create a matching mock gateway order
      const { data: paymentInit } = await paymentService.createPayment(order.id);

      // Step 3: simulate the gateway's checkout completing successfully
      // (in a real integration this is where Razorpay's widget would run)
      await new Promise((resolve) => setTimeout(resolve, 900)); // brief pause for realism
      const { data: mockResult } = await paymentService.simulateCheckout(paymentInit.razorpayOrderId);

      // Step 4: send the "payment" back to our backend for signature verification
      await paymentService.verifyPayment(mockResult.orderId, mockResult.paymentId, mockResult.signature);

      setPlacedOrder({ ...order, status: 'CONFIRMED' });
      setStage('success');
      await refreshCart();
      showToast('Payment successful — order confirmed');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not complete checkout. Please try again.');
      setStage('review');
    }
  };

  if (stage === 'success' && placedOrder) {
    return (
      <div className="container checkout-success">
        <span className="eyebrow">Order #{placedOrder.id}</span>
        <h1>Thanks — your order is in.</h1>
        <p className="checkout-success-sub">
          Status: <span className="badge badge-confirmed">{placedOrder.status}</span>
        </p>

        <div className="card checkout-summary">
          {placedOrder.items.map((item) => (
            <div className="checkout-summary-row" key={item.productId}>
              <span>{item.productName} × {item.quantity}</span>
              <span>₹{item.subtotal.toFixed(2)}</span>
            </div>
          ))}
          <div className="checkout-summary-row checkout-summary-total">
            <span>Total</span>
            <span>₹{placedOrder.totalAmount.toFixed(2)}</span>
          </div>
        </div>

        <p className="checkout-note">A confirmation email is on its way to {user?.email}.</p>

        <div className="checkout-actions">
          <Link to="/orders" className="btn btn-primary">View my orders</Link>
          <Link to="/products" className="btn btn-outline">Continue shopping</Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container empty-state">
        <h2>Nothing to check out</h2>
        <p style={{ marginTop: '0.5rem' }}>Your cart is empty.</p>
        <Link to="/products" className="btn btn-clay" style={{ marginTop: '1.5rem' }}>
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="container checkout-page">
      <span className="eyebrow">Checkout</span>
      <h1>Review and pay</h1>

      <div className="card checkout-summary">
        {items.map((item) => (
          <div className="checkout-summary-row" key={item.id}>
            <span>{item.productName} × {item.quantity}</span>
            <span>₹{item.subtotal.toFixed(2)}</span>
          </div>
        ))}
        <div className="checkout-summary-row checkout-summary-total">
          <span>Total</span>
          <span>₹{totalPrice.toFixed(2)}</span>
        </div>
      </div>

      <div className="card mock-card-panel">
        <span className="eyebrow">Payment (demo gateway)</span>
        <div className="mock-card-fields">
          <div className="field">
            <label>Card number</label>
            <input value={DEMO_CARD.number} readOnly />
          </div>
          <div className="mock-card-row">
            <div className="field">
              <label>Expiry</label>
              <input value={DEMO_CARD.expiry} readOnly />
            </div>
            <div className="field">
              <label>CVV</label>
              <input value={DEMO_CARD.cvv} readOnly />
            </div>
          </div>
        </div>
        <p className="checkout-note" style={{ marginTop: 0 }}>
          This is a simulated payment gateway built for this project — no real
          card network, bank, or money is involved. The backend still runs a
          full create → verify → HMAC signature check, the same shape a real
          Razorpay/Stripe integration uses.
        </p>
      </div>

      {error && <div className="auth-error">{error}</div>}

      <div className="checkout-actions">
        <button className="btn btn-clay" onClick={handlePay} disabled={stage === 'paying'}>
          {stage === 'paying' ? <span className="spinner" /> : `Pay ₹${totalPrice.toFixed(2)}`}
        </button>
        <Link to="/cart" className="btn btn-outline">Back to cart</Link>
      </div>
    </div>
  );
}
