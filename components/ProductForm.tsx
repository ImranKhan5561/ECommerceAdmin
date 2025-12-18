'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import ImageUpload from './ImageUpload';
import { Product, ProductFormData } from '@/lib/types';
import { productApi, categoryApi } from '@/lib/api';

interface ProductFormProps {
  product?: Product;
  onSubmit: (data: FormData) => Promise<void>;
  isLoading: boolean;
}

export default function ProductForm({ product, onSubmit, isLoading }: ProductFormProps) {
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [images, setImages] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<{ id: string; url: string }[]>([]);
  const [removeImageIds, setRemoveImageIds] = useState<string[]>([]);
  const [replaceImageId, setReplaceImageId] = useState<string | null>(null);
  const [replaceImage, setReplaceImage] = useState<File | null>(null);

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<ProductFormData>({
  defaultValues: product ? {
    id: product.id,
    name: product.name,
    description: product.description || '',
    price: Number(product.price), // Convert string to number
    old_price: product.old_price ? Number(product.old_price) : undefined, // Convert if exists
    brand: product.brand || '',
    stock: product.stock,
    featured: product.featured, // Note: changed from is_featured to featured
    status: product.status,
    category_id: product.category_id || 0,
  } : {
    name: '',
    description: '',
    price: 0,
    old_price: undefined,
    brand: '',
    stock: 0,
    featured: false,
    status: 'active',
    category_id: 0,
  }
});
  // Load categories
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await categoryApi.getAll();
        setCategories(response.data);
      } catch (error) {
        console.error('Failed to load categories:', error);
      }
    };
    loadCategories();
  }, []);

  // Load existing images if editing
  useEffect(() => {
  if (product?.images?.length) {
    setExistingImages(
      product.images.map((url, index) => ({
        id: String(index), 
        url
      }))
    );
  }
}, [product]);



  const handleImagesChange = (files: File[]) => {
    setImages(files);
  };

  const handleRemoveExisting = (id: string) => {
    setRemoveImageIds(prev => [...prev, id]);
    setExistingImages(prev => prev.filter(img => img.id !== id));
  };

  const handleReplaceImage = (id: string, file: File) => {
    setReplaceImageId(id);
    setReplaceImage(file);
  };

  const onSubmitForm = async (data: ProductFormData) => {
    const formData = new FormData();
    
    // Append form data
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
         if (key === 'featured') {
        formData.append(`product[is_featured]`, value.toString());
      } else {
        formData.append(`product[${key}]`, value.toString());
      }
      }
    });
    
    // Append images
    images.forEach(file => {
      formData.append('new_images[]', file);
    });
    
    // Append image operations
    if (removeImageIds.length > 0) {
      removeImageIds.forEach(id => {
        formData.append('remove_image_ids[]', id);
      });
    }
    
    if (replaceImageId && replaceImage) {
      formData.append('replace_image_id', replaceImageId);
      formData.append('replace_image', replaceImage);
    }
    
    await onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Basic Information */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Basic Information</h2>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Product Name *
            </label>
            <input
              type="text"
              {...register('name', { required: 'Product name is required' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.name && (
              <p className="text-sm text-red-600 mt-1">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              {...register('description')}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category *
            </label>
            <select
              {...register('category_id', { required: 'Category is required', valueAsNumber: true })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={0}>Select a category</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.category_id && (
              <p className="text-sm text-red-600 mt-1">{errors.category_id.message}</p>
            )}
          </div>
        </div>

        {/* Pricing & Status */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Pricing & Status</h2>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Current Price *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2">$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  {...register('price', { required: 'Price is required', valueAsNumber: true })}
                  className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              {errors.price && (
                <p className="text-sm text-red-600 mt-1">{errors.price.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Old Price
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2">$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  {...register('old_price', { valueAsNumber: true })}
                  className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Brand
            </label>
            <input
              type="text"
              {...register('brand')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Stock
              </label>
              <input
                type="number"
                min="0"
                {...register('stock', { valueAsNumber: true })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                {...register('status')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              {...register('featured')}
              id="is_featured"
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <label htmlFor="is_featured" className="ml-2 text-sm text-gray-700">
              Featured Product
            </label>
          </div>
        </div>
      </div>

      {/* Image Upload Section */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Product Images</h2>
        <ImageUpload
          images={images}
          existingImages={existingImages}
          onImagesChange={handleImagesChange}
          onRemoveExisting={handleRemoveExisting}
          onReplaceImage={handleReplaceImage}
          multiple={true}
          maxImages={10}
        />
      </div>

      {/* Submit Button */}
      <div className="flex justify-end space-x-4 pt-6 border-t">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
          disabled={isLoading}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Saving...' : product ? 'Update Product' : 'Create Product'}
        </button>
      </div>
    </form>
  );
}