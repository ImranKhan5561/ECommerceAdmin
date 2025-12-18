import { NextResponse } from 'next/server';

// Mock data for testing
const mockProducts = [
  {
    id: 1,
    name: 'Sample Product 1',
    description: 'This is a sample product description',
    price: 99.99,
    old_price: 129.99,
    brand: 'Sample Brand',
    stock: 50,
    is_featured: true,
    status: 'active',
    category_id: 1,
    images: [
      { id: '1', url: 'https://via.placeholder.com/300x300', filename: 'product1.jpg' }
    ],
    product_variants: [
      {
        id: 1,
        product_id: 1,
        sku: 'PROD-001-RED-M',
        price: 99.99,
        stock: 25,
        options: { color: 'red', size: 'M' },
        images: []
      }
    ],
    created_at: '2024-01-15T10:30:00Z',
    updated_at: '2024-01-15T10:30:00Z'
  },
  {
    id: 2,
    name: 'Sample Product 2',
    description: 'Another sample product',
    price: 49.99,
    old_price: null,
    brand: 'Another Brand',
    stock: 100,
    is_featured: false,
    status: 'active',
    category_id: 2,
    images: [],
    product_variants: [],
    created_at: '2024-01-14T14:20:00Z',
    updated_at: '2024-01-14T14:20:00Z'
  }
];

const mockCategories = [
  { id: 1, name: 'Electronics' },
  { id: 2, name: 'Clothing' },
  { id: 3, name: 'Home & Garden' },
];

export async function GET() {
  return NextResponse.json(mockProducts);
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const newProduct = {
      id: mockProducts.length + 1,
      ...data,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      images: [],
      product_variants: []
    };
    mockProducts.push(newProduct);
    return NextResponse.json(newProduct, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}