import { describe, expect, it } from 'vitest';
import { calculateCartTotals } from './cart.ts';
import type { CartItem } from '../types/cart.ts';
import type { Product } from '../types/product.ts';

const makeProduct = (id: number, price: number): Product => ({
  id,
  title: `Product ${id}`,
  price,
  category: 'test',
  image: '',
});

const makeCartItem = (id: number, price: number, quantity: number): CartItem => ({
  product: makeProduct(id, price),
  quantity,
});

describe('calculateCartTotals', () => {
  it('sums prices of all items with quantity', () => {
    const cart = [makeCartItem(1, 10, 2), makeCartItem(2, 5, 3)];

    const totals = calculateCartTotals(cart, null);

    expect(totals.subtotal).toBe(35);
    expect(totals.finalTotal).toBe(35);
  });

  it('returns zeros for an empty cart', () => {
    const totals = calculateCartTotals([], null);

    expect(totals.subtotal).toBe(0);
    expect(totals.discountAmount).toBe(0);
    expect(totals.finalTotal).toBe(0);
  });

  it('applies 10% discount for SALE10', () => {
    const cart = [makeCartItem(1, 100, 1)];

    const totals = calculateCartTotals(cart, 'SALE10');

    expect(totals.subtotal).toBe(100);
    expect(totals.discountAmount).toBe(10);
    expect(totals.finalTotal).toBe(90);
  });

  it('ignores an unknown promo code', () => {
    const cart = [makeCartItem(1, 100, 1)];

    const totals = calculateCartTotals(cart, 'WRONG');

    expect(totals.discountAmount).toBe(0);
    expect(totals.finalTotal).toBe(100);
  });
});
