import type { Product } from '../types/product.ts';

export type SortOrder = 'default' | 'price-asc' | 'price-desc';

export const filterProducts = (products: Product[], query: string): Product[] => {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return products;
  }

  return products.filter((product) => product.title.toLowerCase().includes(normalizedQuery));
};

export const filterProductsByCategory = (products: Product[], category: string): Product[] => {
  if (category === 'all-categories') {
    return products;
  }

  return products.filter((product) => product.category === category);
};

export const filterByPrice = (
  products: Product[],
  fromValue: string,
  toValue: string,
): Product[] => {
  const parsedMin = Number(fromValue);
  const parsedMax = Number(toValue);

  const minPrice = fromValue.trim() === '' || Number.isNaN(parsedMin) ? -Infinity : parsedMin;
  const maxPrice = toValue.trim() === '' || Number.isNaN(parsedMax) ? Infinity : parsedMax;

  return products.filter(({ price }) => price >= minPrice && price <= maxPrice);
};

export const sortProducts = (products: Product[], sortOrder: SortOrder): Product[] => {
  if (sortOrder === 'price-asc') {
    return [...products].sort((a, b) => a.price - b.price);
  }

  if (sortOrder === 'price-desc') {
    return [...products].sort((a, b) => b.price - a.price);
  }

  return products;
};
