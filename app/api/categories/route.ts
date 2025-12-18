import { NextResponse } from 'next/server';

const mockCategories = [
  { id: 1, name: 'Electronics', description: 'Electronic devices and accessories' },
  { id: 2, name: 'Clothing', description: 'Apparel and fashion items' },
  { id: 3, name: 'Home & Garden', description: 'Home decor and garden supplies' },
  { id: 4, name: 'Books', description: 'Books and literature' },
  { id: 5, name: 'Sports', description: 'Sports equipment and accessories' },
];

export async function GET() {
  return NextResponse.json(mockCategories);
}