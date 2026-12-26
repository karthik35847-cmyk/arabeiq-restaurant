import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '../context/ToastContext';
import { CartProvider, useCart } from '../context/CartContext';
import { formatInr } from '../services/api';
import { DishModal } from '../components/DishModal';
import type { MenuItem } from '../types';

const sampleDish: MenuItem = {
  _id: '507f1f77bcf86cd799439011',
  name: 'Classic Chicken Mandi',
  slug: 'classic-chicken-mandi',
  category: { _id: 'cat1', name: 'Chicken Mandi', slug: 'chicken-mandi', description: '', image: '', sortOrder: 1, isActive: true },
  shortDescription: 'Sample Mandi dish',
  description: 'Aromatic saffron rice topped with spiced chicken.',
  priceInr: 280,
  isPriceVerified: false,
  isSampleData: true,
  image: '/images/chicken-mandi.jpg',
  isVegetarian: false,
  spiceLevel: 'mild',
  servingSize: 'Single (Sample)',
  prepTimeMinutes: 25,
  isAvailable: true,
  isFeatured: true,
  isSignature: true,
  tags: ['Signature'],
  allergens: ['Tree nuts'],
  sortOrder: 1,
};

function CartCounterProbe() {
  const { itemCount, subtotalInr } = useCart();
  return (
    <div>
      <span data-testid="cart-count">{itemCount}</span>
      <span data-testid="cart-subtotal">{subtotalInr}</span>
    </div>
  );
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('ARABEiQ Frontend Components & Business Helpers', () => {
  it('formats INR currency properly', () => {
    expect(formatInr(280)).toMatch(/₹\s?280/);
    expect(formatInr(1250)).toMatch(/₹\s?1,250/);
  });

  it('displays unverified sample price warning inside DishModal and adds selected quantity to cart', () => {
    const onClose = vi.fn();
    render(
      <MemoryRouter>
        <ToastProvider>
          <CartProvider>
            <DishModal item={sampleDish} onClose={onClose} />
            <CartCounterProbe />
          </CartProvider>
        </ToastProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText('Classic Chicken Mandi')).toBeInTheDocument();
    expect(screen.getByText(/Sample Price · Unverified/i)).toBeInTheDocument();

    const incBtn = screen.getByRole('button', { name: /increase quantity/i });
    fireEvent.click(incBtn);

    const addBtn = screen.getByRole('button', { name: /add · ₹/i });
    fireEvent.click(addBtn);

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('cart-count')).toHaveTextContent('2');
    expect(screen.getByTestId('cart-subtotal')).toHaveTextContent('560');
  });

  it('disables ordering button when a dish is unavailable', () => {
    render(
      <MemoryRouter>
        <ToastProvider>
          <CartProvider>
            <DishModal item={{ ...sampleDish, isAvailable: false }} onClose={vi.fn()} />
          </CartProvider>
        </ToastProvider>
      </MemoryRouter>,
    );

    const btn = screen.getByRole('button', { name: /currently unavailable/i });
    expect(btn).toBeDisabled();
  });
});
