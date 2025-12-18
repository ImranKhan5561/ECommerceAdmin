'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Edit, Trash2, Eye, Plus, Search } from 'lucide-react';
import { Product } from '@/lib/types';
import { productApi } from '@/lib/api';

// Add this interface if not present
interface ProductListProps {
  products: Product[];
  onDelete: (id: number) => Promise<void>;
}

export default function ProductList({ products, onDelete }: ProductListProps) {
  const [filteredProducts, setFilteredProducts] = useState<Product[]>(products);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isDeleting, setIsDeleting] = useState<number | null>(null);

  // Update filtered products when products or filters change
  useEffect(() => {
    const filtered = products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || product.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
    setFilteredProducts(filtered);
  }, [products, searchTerm, statusFilter]);

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    setIsDeleting(id);
    try {
      await onDelete(id);
      // Note: The parent component should update the products list
    } catch (error) {
      console.error('Failed to delete product:', error);
      alert('Failed to delete product');
    } finally {
      setIsDeleting(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-600">Manage your products and variants</p>
        </div>
        <Link
          href="/products/new"
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Product
        </Link>
      </div>

      {/* Rest of the component remains the same */}
      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div className="flex gap-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Variants
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredProducts.map((product) => (
  <tr key={product.id} className="hover:bg-gray-50">
    <td className="px-6 py-4">
      <div className="flex items-center">
        {product.thumbnail ? (
          <img
            src={product.thumbnail}
            alt={product.name}
            className="w-10 h-10 rounded-md object-cover mr-3"
          />
        ) : (
          <div className="w-10 h-10 bg-gray-200 rounded-md mr-3 flex items-center justify-center">
            <span className="text-gray-400 text-xs">No image</span>
          </div>
        )}
        <div>
          <div className="font-medium text-gray-900">{product.name}</div>
          {product.brand && (
            <div className="text-sm text-gray-500">{product.brand}</div>
          )}
        </div>
      </div>
    </td>
    <td className="px-6 py-4">
      <div className="text-gray-900">${Number(product.price).toFixed(2)}</div>
      {product.old_price && Number(product.old_price) > Number(product.price) && (
        <div className="text-sm text-gray-500 line-through">
          ${Number(product.old_price).toFixed(2)}
        </div>
      )}
    </td>
    <td className="px-6 py-4">
      <span className={`px-2 py-1 text-xs rounded-full ${
        product.stock > 10 ? 'bg-green-100 text-green-800' :
        product.stock > 0 ? 'bg-yellow-100 text-yellow-800' :
        'bg-red-100 text-red-800'
      }`}>
        {product.stock} in stock
      </span>
    </td>
    <td className="px-6 py-4">
      <span className={`px-2 py-1 text-xs rounded-full ${
        product.status === 'active' 
          ? 'bg-green-100 text-green-800' 
          : 'bg-red-100 text-red-800'
      }`}>
        {product.status === 'active' ? 'Active' : 'Inactive'}
      </span>
    </td>
    <td className="px-6 py-4">
  <div className="flex flex-wrap gap-1">
    {/* Correct way to access nested variants */}
    {product.variants && product.variants.length > 0 && product.variants.map((variantGroup) => (
      variantGroup.variants?.map((variant) => (
        <span
          key={variant.id}
          className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded"
          title={`Price: $${Number(variant.price).toFixed(2)} | Stock: ${variant.stock}`}
        >
          {variant.label || `Variant #${variant.id}`}
        </span>
      ))
    ))}
    
    {/* If no variants */}
    {(!product.variants || product.variants.length === 0 || 
      product.variants.every(group => !group.variants || group.variants.length === 0)) && (
      <span className="text-gray-400 text-xs">No variants</span>
    )}
  </div>
</td>
    <td className="px-6 py-4">
      <div className="flex items-center space-x-2">
        <Link
          href={`/products/${product.id}`}
          className="p-1 text-gray-400 hover:text-blue-600 transition"
          title="View"
        >
          <Eye className="w-5 h-5" />
        </Link>
        <Link
          href={`/products/${product.id}/edit`}
          className="p-1 text-gray-400 hover:text-green-600 transition"
          title="Edit"
        >
          <Edit className="w-5 h-5" />
        </Link>
        <button
          onClick={() => handleDelete(product.id)}
          disabled={isDeleting === product.id}
          className="p-1 text-gray-400 hover:text-red-600 transition disabled:opacity-50"
          title="Delete"
        >
          <Trash2 className="w-5 h-5" />
        </button>
        <Link
          href={`/products/${product.id}#variants`}
          className="text-sm text-blue-600 hover:text-blue-800 transition"
        >
          Manage Variants
        </Link>
      </div>
    </td>
  </tr>
))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Search className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
            <p className="text-gray-500">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your search or filters' 
                : 'Get started by creating your first product'}
            </p>
            {!searchTerm && statusFilter === 'all' && (
              <Link
                href="/products/new"
                className="inline-flex items-center mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Product
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}