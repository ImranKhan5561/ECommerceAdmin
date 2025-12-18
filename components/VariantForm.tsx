'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import ImageUpload from './ImageUpload';
import { VariantFormData, ProductVariant, Category } from '@/lib/types';
import { productApi, categoryApi } from '@/lib/api';
import { COLORS, SIZES, MATERIALS, PRODUCT_TYPES } from '@/utils/constants';

interface VariantFormProps {
  productId: number;
  variant?: ProductVariant;
  productCategoryId?: number; // Pass product's category ID
  onSubmit: (data: FormData) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
}

// Define option templates for different product types
const OPTION_TEMPLATES: Record<string, Array<{
  key: string;
  label: string;
  type: 'select' | 'text' | 'number';
  options?: Array<{ value: string; label: string }>;
}>> = {
  // Clothing
  1: [
    { key: 'color', label: 'Color', type: 'select', options: COLORS.map(c => ({ value: c.value, label: c.label })) },
    { key: 'size', label: 'Size', type: 'select', options: SIZES.map(s => ({ value: s, label: s })) },
    { key: 'material', label: 'Material', type: 'select', options: MATERIALS.map(m => ({ value: m, label: m })) },
    { key: 'fit', label: 'Fit', type: 'select', options: [
      { value: 'slim', label: 'Slim' },
      { value: 'regular', label: 'Regular' },
      { value: 'loose', label: 'Loose' }
    ]}
  ],
  // Electronics (like mobile phones)
  2: [
    { key: 'color', label: 'Color', type: 'select', options: COLORS.map(c => ({ value: c.value, label: c.label })) },
    { key: 'storage', label: 'Storage', type: 'select', options: [
      { value: '64GB', label: '64GB' },
      { value: '128GB', label: '128GB' },
      { value: '256GB', label: '256GB' },
      { value: '512GB', label: '512GB' },
      { value: '1TB', label: '1TB' }
    ]},
    { key: 'ram', label: 'RAM', type: 'select', options: [
      { value: '4GB', label: '4GB' },
      { value: '6GB', label: '6GB' },
      { value: '8GB', label: '8GB' },
      { value: '12GB', label: '12GB' },
      { value: '16GB', label: '16GB' }
    ]},
    { key: 'model', label: 'Model', type: 'text' }
  ],
  // Shoes
  3: [
    { key: 'color', label: 'Color', type: 'select', options: COLORS.map(c => ({ value: c.value, label: c.label })) },
    { key: 'size', label: 'Size', type: 'number' },
    { key: 'width', label: 'Width', type: 'select', options: [
      { value: 'narrow', label: 'Narrow' },
      { value: 'medium', label: 'Medium' },
      { value: 'wide', label: 'Wide' }
    ]},
    { key: 'material', label: 'Material', type: 'select', options: MATERIALS.map(m => ({ value: m, label: m })) }
  ]
  // Add more categories as needed
};

export default function VariantForm({
  productId,
  variant,
  productCategoryId,
  onSubmit,
  onCancel,
  isLoading
}: VariantFormProps) {
  const [images, setImages] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<{ id: string; url: string }[]>([]);
  const [removeImageIds, setRemoveImageIds] = useState<string[]>([]);
  const [replaceImageId, setReplaceImageId] = useState<string | null>(null);
  const [replaceImage, setReplaceImage] = useState<File | null>(null);
  const [customOptions, setCustomOptions] = useState<Array<{key: string, value: string}>>([]);
  const [availableTemplates, setAvailableTemplates] = useState<typeof OPTION_TEMPLATES[1]>([]);

  useEffect(() => {
    // Load option templates based on product category
    if (productCategoryId && OPTION_TEMPLATES[productCategoryId]) {
      setAvailableTemplates(OPTION_TEMPLATES[productCategoryId]);
    } else {
      // Default templates if category not found
      setAvailableTemplates([
        { key: 'color', label: 'Color', type: 'select', options: COLORS.map(c => ({ value: c.value, label: c.label })) },
        { key: 'size', label: 'Size', type: 'text' }
      ]);
    }
  }, [productCategoryId]);

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<VariantFormData>({
    defaultValues: variant ? {
      sku: variant.sku || '',
      price: variant.price ? Number(variant.price) : 0,
      stock: variant.stock,
      options: variant.options || {},
    } : {
      sku: '',
      price: 0,
      stock: 0,
      options: {},
    }
  });

  useEffect(() => {
    if (variant?.images) {
      const imagesArray = variant.images as any[];
      if (imagesArray.length > 0 && typeof imagesArray[0] === 'string') {
        setExistingImages(
          imagesArray.map((url: string, index: number) => ({
            id: String(index),
            url: url
          }))
        );
      }
    }
  }, [variant]);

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

  const addCustomOption = () => {
    const key = prompt('Enter option key (e.g., "processor", "screen_size"):');
    if (key && key.trim()) {
      const value = prompt(`Enter value for "${key}":`);
      if (value && value.trim()) {
        const newOptions = { ...watch('options'), [key]: value };
        setValue('options', newOptions);
        setCustomOptions(prev => [...prev, { key, value }]);
      }
    }
  };

  const removeOption = (key: string) => {
    const newOptions = { ...watch('options') };
    delete newOptions[key];
    setValue('options', newOptions);
    setCustomOptions(prev => prev.filter(opt => opt.key !== key));
  };

  const onSubmitForm = async (data: VariantFormData) => {
    const formData = new FormData();
    
    // Append form data
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (key === 'options') {
          formData.append(`product_variant[${key}]`, JSON.stringify(value));
        } else if (key === 'price') {
          formData.append(`product_variant[${key}]`, value.toString());
        } else {
          formData.append(`product_variant[${key}]`, value.toString());
        }
      }
    });
    
    // Append images
    images.forEach(file => {
      formData.append('images[]', file);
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

  const options = watch('options');

  return (
    <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Variant Information */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Variant Information</h2>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              SKU (Optional)
            </label>
            <input
              type="text"
              {...register('sku')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., PROD-001-RED-M or IPHONE-15-BLUE-256GB"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Price
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2">$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  {...register('price', { 
                    valueAsNumber: true,
                    setValueAs: (value) => value === '' ? undefined : Number(value)
                  })}
                  className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Stock *
              </label>
              <input
                type="number"
                min="0"
                {...register('stock', { 
                  required: 'Stock is required',
                  valueAsNumber: true 
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {errors.stock && (
                <p className="text-sm text-red-600 mt-1">{errors.stock.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Dynamic Options Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Variant Options</h2>
            <button
              type="button"
              onClick={addCustomOption}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              + Add Custom Option
            </button>
          </div>
          
          {/* Pre-defined options based on product category */}
          {availableTemplates.map((template) => (
            <div key={template.key}>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {template.label}
              </label>
              {template.type === 'select' && template.options ? (
                <select
                  onChange={(e) => {
                    const newOptions = { ...options, [template.key]: e.target.value };
                    setValue('options', newOptions);
                  }}
                  value={options?.[template.key] || ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select {template.label.toLowerCase()}</option>
                  {template.options.map(opt => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : template.type === 'text' ? (
                <input
                  type="text"
                  value={options?.[template.key] || ''}
                  onChange={(e) => {
                    const newOptions = { ...options, [template.key]: e.target.value };
                    setValue('options', newOptions);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={`Enter ${template.label.toLowerCase()}`}
                />
              ) : (
                <input
                  type="number"
                  value={options?.[template.key] || ''}
                  onChange={(e) => {
                    const newOptions = { ...options, [template.key]: e.target.value };
                    setValue('options', newOptions);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={`Enter ${template.label.toLowerCase()}`}
                />
              )}
            </div>
          ))}

          {/* Custom Options Display */}
          {customOptions.length > 0 && (
            <div className="mt-4">
              <h3 className="text-sm font-medium text-gray-700 mb-2">Custom Options:</h3>
              <div className="space-y-2">
                {customOptions.map((opt) => (
                  <div key={opt.key} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                    <span className="text-sm">
                      <span className="font-medium">{opt.key}:</span> {opt.value}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeOption(opt.key)}
                      className="text-red-500 hover:text-red-700"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Display all selected options */}
          {options && Object.keys(options).length > 0 && (
            <div className="mt-4">
              <h3 className="text-sm font-medium text-gray-700 mb-2">Selected Options:</h3>
              <div className="flex flex-wrap gap-2">
                {Object.entries(options).map(([key, value]) => (
                  <div
                    key={key}
                    className="bg-blue-100 px-3 py-1 rounded-full text-sm flex items-center gap-1"
                  >
                    <span className="font-medium">{key}:</span>
                    <span>{value}</span>
                    <button
                      type="button"
                      onClick={() => removeOption(key)}
                      className="text-red-500 hover:text-red-700 ml-1"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Image Upload Section */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Variant Images</h2>
        <ImageUpload
          images={images}
          existingImages={existingImages}
          onImagesChange={handleImagesChange}
          onRemoveExisting={handleRemoveExisting}
          onReplaceImage={handleReplaceImage}
          multiple={true}
          maxImages={5}
        />
      </div>

      {/* Submit Button */}
      <div className="flex justify-end space-x-4 pt-6 border-t">
        <button
          type="button"
          onClick={onCancel}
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
          {isLoading ? 'Saving...' : variant ? 'Update Variant' : 'Create Variant'}
        </button>
      </div>
    </form>
  );
}