import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productService, categoryService } from '../services/productService';
import ProductCard from '../components/ProductCard';
import './Products.css';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryId = searchParams.get('category');
  const searchTerm = searchParams.get('search');

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    categoryService.getAll().then((res) => setCategories(res.data || [])).catch(() => {});
  }, []);

  const fetchProducts = useCallback(() => {
    setLoading(true);
    let request;
    if (searchTerm) {
      request = productService.search(searchTerm, page, 12);
    } else if (categoryId) {
      request = productService.getByCategory(categoryId, page, 12);
    } else {
      request = productService.getAll(page, 12);
    }

    request
      .then((res) => {
        setProducts(res.data.content || []);
        setTotalPages(res.data.totalPages || 0);
        setError(null);
      })
      .catch(() => setError('Could not load products. Check that the backend is running.'))
      .finally(() => setLoading(false));
  }, [categoryId, searchTerm, page]);

  useEffect(() => {
    setPage(0);
  }, [categoryId, searchTerm]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleCategoryClick = (id) => {
    if (id === null) {
      searchParams.delete('category');
    } else {
      searchParams.set('category', id);
    }
    searchParams.delete('search');
    setSearchParams(searchParams);
  };

  return (
    <div className="container products-page">
      <div className="products-head">
        <div>
          <span className="eyebrow">{searchTerm ? `Results for "${searchTerm}"` : 'Full catalog'}</span>
          <h1>Shop everything</h1>
        </div>
      </div>

      <div className="products-layout">
        <aside className="products-filters">
          <h4>Categories</h4>
          <button
            className={`filter-link ${!categoryId ? 'filter-link-active' : ''}`}
            onClick={() => handleCategoryClick(null)}
          >
            All products
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              className={`filter-link ${String(categoryId) === String(cat.id) ? 'filter-link-active' : ''}`}
              onClick={() => handleCategoryClick(cat.id)}
            >
              {cat.name}
            </button>
          ))}
        </aside>

        <div className="products-results">
          {error && <div className="card products-error">{error}</div>}

          {loading ? (
            <div className="empty-state">Loading…</div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <p>No products found{searchTerm ? ` for "${searchTerm}"` : ''}.</p>
            </div>
          ) : (
            <>
              <div className="product-grid">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="pagination">
                  <button
                    className="btn btn-outline"
                    disabled={page === 0}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                  >
                    Previous
                  </button>
                  <span className="pagination-status">Page {page + 1} of {totalPages}</span>
                  <button
                    className="btn btn-outline"
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
