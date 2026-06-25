import React from 'react';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <div className="footer-logo">Harvestly</div>
          <p className="footer-tagline">Groceries, sourced with care. Built as a demo storefront.</p>
        </div>
        <div className="footer-meta">
          <span className="eyebrow">System status</span>
          <p>Product catalog cached via Redis · PostgreSQL indexed lookups</p>
        </div>
      </div>
    </footer>
  );
}
