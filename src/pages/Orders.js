import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderService } from '../services/orderService';
import './Orders.css';

const statusClass = {
  PENDING: 'badge-pending',
  CONFIRMED: 'badge-confirmed',
  SHIPPED: 'badge-shipped',
  DELIVERED: 'badge-delivered',
  CANCELLED: 'badge-cancelled',
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    orderService
      .getMyOrders(0, 20)
      .then((res) => setOrders(res.data.content || []))
      .catch(() => setError('Could not load your orders.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="container empty-state">Loading your orders…</div>;

  if (error) {
    return <div className="container empty-state">{error}</div>;
  }

  if (orders.length === 0) {
    return (
      <div className="container empty-state">
        <h2>No orders yet</h2>
        <p style={{ marginTop: '0.5rem' }}>Once you place an order, it'll show up here.</p>
        <Link to="/products" className="btn btn-clay" style={{ marginTop: '1.5rem' }}>
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="container orders-page">
      <span className="eyebrow">Order history</span>
      <h1>My orders</h1>

      <div className="orders-list">
        {orders.map((order) => (
          <div className="card order-card" key={order.id}>
            <div className="order-card-head">
              <div>
                <p className="order-card-id">Order #{order.id}</p>
                <p className="order-card-date">
                  {new Date(order.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric', month: 'short', year: 'numeric',
                  })}
                </p>
              </div>
              <span className={`badge ${statusClass[order.status] || 'badge-pending'}`}>
                {order.status}
              </span>
            </div>

            <div className="order-card-items">
              {order.items.map((item) => (
                <div className="order-card-item" key={item.productId}>
                  <span>{item.productName} × {item.quantity}</span>
                  <span>₹{item.subtotal.toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="order-card-total">
              <span>Total</span>
              <span>₹{order.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
