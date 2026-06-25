import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productService, categoryService } from '../services/productService';
import ProductCard from '../components/ProductCard';
import './Home.css';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([productService.getAll(0, 8), categoryService.getAll()])
      .then(([prodRes, catRes]) => {
        if (!active) return;
        setProducts(prodRes.data.content || []);
        setCategories(catRes.data || []);
        setError(null);
      })
      .catch(() => {
        if (active) setError('Could not reach the backend. Is your Spring Boot app running on :8080?');
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  return (
    <div className="home">
      <section className="hero">
        <div className="container hero-inner">
          <span className="eyebrow">Today's harvest · Updated daily</span>
          <h1 className="hero-title">
            Good food,<br /><em>simply</em> sourced.
          </h1>
          <p className="hero-sub">
            Pantry staples, fresh produce, and small-batch goods — picked, priced,
            and delivered without the markup.
          </p>
          <div className="hero-actions">
            <Link to="/products" className="btn btn-clay">Browse the shop</Link>
            <a href="#categories" className="btn btn-outline">See categories</a>
          </div>
        </div>
      </section>

      {error && (
        <div className="container">
          <div className="home-error card">{error}</div>
        </div>
      )}

      {categories.length > 0 && (
        <section className="container" id="categories">
          <div className="section-head">
            <span className="eyebrow">Shop by category</span>
          </div>
          <div className="category-row">
            {categories.map((cat) => (
              <Link key={cat.id} to={`/products?category=${cat.id}`} className="category-chip">
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="container">
        <div className="section-head">
          <span className="eyebrow">Fresh in</span>
          <h2>This week's picks</h2>
        </div>

        {loading ? (
          <div className="empty-state">Loading the shelves…</div>
        ) : products.length === 0 && !error ? (
          <div className="empty-state">
            <p>No products yet. Add some from the Admin panel to populate the shop.</p>
          </div>
        ) : (
          <div className="product-grid">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
