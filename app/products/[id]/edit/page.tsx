'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import ProductForm from '@/components/ProductForm';
import { Product } from '@/lib/types';
import { productApi } from '@/lib/api';

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingProduct, setIsLoadingProduct] = useState(true);

  const productId = Number(params.id);

  useEffect(() => {
    loadProduct();
  }, [productId]);

  const loadProduct = async () => {
    try {
      setIsLoadingProduct(true);
      const response = await productApi.getById(productId);
      setProduct(response.data);
    } catch (error) {
      console.error('Failed to load product:', error);
      alert('Failed to load product');
      router.push('/products');
    } finally {
      setIsLoadingProduct(false);
    }
  };

  const handleSubmit = async (formData: FormData) => {
    try {
      setIsLoading(true);
      await productApi.update(productId, formData);
      router.push(`/products/${productId}`);
      router.refresh();
    } catch (error: any) {
      console.error('Failed to update product:', error);
      alert(error.response?.data?.errors?.join('\n') || 'Failed to update product');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoadingProduct) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900">Product not found</h2>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Edit Product</h1>
        <p className="text-gray-600">Update product details</p>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <ProductForm 
          product={product} 
          onSubmit={handleSubmit} 
          isLoading={isLoading} 
        />
      </div>
    </div>
  );
}