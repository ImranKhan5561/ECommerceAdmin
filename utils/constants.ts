export const PRODUCT_STATUS = {
  active: 'Active',
  inactive: 'Inactive',
} as const;

export const COLORS = [
  { value: 'red', label: 'Red', hex: '#ef4444' },
  { value: 'blue', label: 'Blue', hex: '#3b82f6' },
  { value: 'green', label: 'Green', hex: '#10b981' },
  { value: 'yellow', label: 'Yellow', hex: '#f59e0b' },
  { value: 'purple', label: 'Purple', hex: '#8b5cf6' },
  { value: 'pink', label: 'Pink', hex: '#ec4899' },
  { value: 'black', label: 'Black', hex: '#000000' },
  { value: 'white', label: 'White', hex: '#ffffff' },
  { value: 'gray', label: 'Gray', hex: '#6b7280' },
];

export const SIZES = [
  'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'
];

export const MATERIALS = [
  'Cotton', 'Polyester', 'Silk', 'Wool', 'Leather', 'Denim', 'Linen'
];

export const PRODUCT_CATEGORIES = {
  1: 'Clothing',
  2: 'Electronics',
  3: 'Shoes',
  4: 'Books',
  5: 'Home & Garden',
  6: 'Beauty',
  7: 'Sports',
  8: 'Toys'
} as const;