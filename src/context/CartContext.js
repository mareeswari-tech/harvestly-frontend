import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!user) {
      setItems([]);
      setTotalAmount(0);
      setTotalItems(0);
      return;
    }
    setLoading(true);
    try {
      const { data } = await cartService.getCart();
      setItems(data.items || []);
      setTotalAmount(data.totalAmount || 0);
      setTotalItems(data.totalItems || 0);
    } catch {
      // Backend unreachable or token expired - keep cart empty rather than crash
      setItems([]);
      setTotalAmount(0);
      setTotalItems(0);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Re-fetch whenever the logged-in user changes (login, logout, signup)
  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  // product here is a ProductResponse from the backend ({ id, name, price, ... })
  const addItem = useCallback(async (product, quantity = 1) => {
    if (!user) {
      throw new Error('NOT_LOGGED_IN');
    }
    const { data } = await cartService.addItem(product.id, quantity);
    setItems(data.items || []);
    setTotalAmount(data.totalAmount || 0);
    setTotalItems(data.totalItems || 0);
  }, [user]);

  const updateQuantity = useCallback(async (cartItemId, quantity) => {
    if (quantity <= 0) {
      const { data } = await cartService.removeItem(cartItemId);
      setItems(data.items || []);
      setTotalAmount(data.totalAmount || 0);
      setTotalItems(data.totalItems || 0);
      return;
    }
    const { data } = await cartService.updateQuantity(cartItemId, quantity);
    setItems(data.items || []);
    setTotalAmount(data.totalAmount || 0);
    setTotalItems(data.totalItems || 0);
  }, []);

  const removeItem = useCallback(async (cartItemId) => {
    const { data } = await cartService.removeItem(cartItemId);
    setItems(data.items || []);
    setTotalAmount(data.totalAmount || 0);
    setTotalItems(data.totalItems || 0);
  }, []);

  const clearCart = useCallback(async () => {
    await cartService.clearCart();
    setItems([]);
    setTotalAmount(0);
    setTotalItems(0);
  }, []);

  return (
    <CartContext.Provider
      value={{
        items,
        totalPrice: totalAmount,
        totalItems,
        loading,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
