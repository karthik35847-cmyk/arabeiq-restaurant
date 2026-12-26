import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, MenuItem } from '../types';

const CART_STORAGE_KEY = 'arabeiq_cart_v1';

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: MenuItem, qty?: number) => void;
  updateQty: (itemId: string, qty: number) => void;
  removeItem: (itemId: string) => void;
  clearCart: () => void;
  itemCount: number;
  subtotalInr: number;
  hasUnverifiedPrices: boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota errors
    }
  }, [items]);

  const addItem = useCallback((item: MenuItem, qty = 1) => {
    if (!item.isAvailable) return;
    setItems((prev) => {
      const existing = prev.find((c) => c.item._id === item._id);
      if (existing) {
        return prev.map((c) =>
          c.item._id === item._id ? { ...c, item, quantity: Math.min(30, c.quantity + qty) } : c,
        );
      }
      return [...prev, { item, quantity: Math.min(30, qty) }];
    });
  }, []);

  const updateQty = useCallback((itemId: string, qty: number) => {
    if (qty <= 0) {
      setItems((prev) => prev.filter((c) => c.item._id !== itemId));
      return;
    }
    setItems((prev) => prev.map((c) => (c.item._id === itemId ? { ...c, quantity: Math.min(30, qty) } : c)));
  }, []);

  const removeItem = useCallback((itemId: string) => {
    setItems((prev) => prev.filter((c) => c.item._id !== itemId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const itemCount = useMemo(() => items.reduce((acc, c) => acc + c.quantity, 0), [items]);
  const subtotalInr = useMemo(() => items.reduce((acc, c) => acc + c.item.priceInr * c.quantity, 0), [items]);
  const hasUnverifiedPrices = useMemo(() => items.some((c) => !c.item.isPriceVerified), [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        updateQty,
        removeItem,
        clearCart,
        itemCount,
        subtotalInr,
        hasUnverifiedPrices,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
