'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Edit, 
  ArrowLeft, 
  Package, 
  ShoppingBag,
  Plus,
  Trash2
} from 'lucide-react';
import VariantForm from '@/components/VariantForm';
import { Product, ProductVariant, VariantGroup } from '@/lib/types';
import { productApi } from '@/lib/api';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showVariantForm, setShowVariantForm] = useState(false);
  const [editingVariant, setEditingVariant] = useState<ProductVariant | null>(null);

  const productId = Number(params.id);

  useEffect(() => {
    loadProduct();
  }, [productId]);

  const loadProduct = async () => {
  try {
    setIsLoading(true);
    const response = await productApi.getById(productId);
    setProduct(response.data);
    
    // Extract all ProductVariants from the nested structure
    const allVariants = response.data.variants?.flatMap(
      (group: VariantGroup) => group.variants || []
    ) || [];
    
    setVariants(allVariants); 
  } catch (error) {
    console.error('Failed to load product:', error);
    alert('Failed to load product');
    router.push('/products');
  } finally {
    setIsLoading(false);
  }
};
  const handleDeleteVariant = async (variantId: number) => {
    if (!confirm('Are you sure you want to delete this variant?')) return;
    
    try {
      await productApi.deleteVariant(productId, variantId);
      loadProduct(); 
    } catch (error) {
      console.error('Failed to delete variant:', error);
      alert('Failed to delete variant');
    }
  };

  const handleVariantSubmit = async (formData: FormData) => {
    try {
      if (editingVariant) {
        await productApi.updateVariant(productId, editingVariant.id, formData);
      } else {
        await productApi.createVariant(productId, formData);
      }
      setShowVariantForm(false);
      setEditingVariant(null);
      loadProduct(); // Reload to get updated variants
    } catch (error: any) {
      console.error('Failed to save variant:', error);
      alert(error.response?.data?.errors?.join('\n') || 'Failed to save variant');
    }
  };

  if (isLoading) {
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
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            href="/products"
            className="p-2 text-gray-400 hover:text-gray-600 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{product.name}</h1>
            <p className="text-gray-600">Product details and variants</p>
          </div>
        </div>
        <div className="flex space-x-3">
          <Link
            href={`/products/${productId}/edit`}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit Product
          </Link>
        </div>
      </div>

      {/* Product Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Images */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Image */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Images</h2>
            {product.images && product.images.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {product.images.map((image, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={typeof image === 'string' ? image:"" }
                      alt={product.name}
                      className="w-full h-48 object-cover rounded-lg"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                <Package className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500">No images uploaded</p>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Description</h2>
            <div className="prose max-w-none">
              {product.description ? (
                <p className="text-gray-700 whitespace-pre-wrap">{product.description}</p>
              ) : (
                <p className="text-gray-500 italic">No description provided</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Info & Stats */}
        <div className="space-y-6">
          {/* Product Info */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Product Information</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Status</span>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  product.status === 'active' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {product.status === 'active' ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Price</span>
                <span className="font-medium">${Number(product.price).toFixed(2)}</span>
              </div>
              {product.old_price && Number(product.old_price) > Number(product.price) && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Old Price</span>
                  <span className="text-gray-500 line-through">${Number(product.old_price).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Stock</span>
                <span className={`font-medium ${
                  product.stock > 10 ? 'text-green-600' :
                  product.stock > 0 ? 'text-yellow-600' :
                  'text-red-600'
                }`}>
                  {product.stock} units
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Brand</span>
                <span>{product.brand || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Featured</span>
                <span>{product.featured ? 'Yes' : 'No'}</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <button
                onClick={() => setShowVariantForm(true)}
                className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Variant
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Variants Section */}
      <div id="variants" className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Product Variants</h2>
            <span className="text-sm text-gray-600">
              {variants.length} variant(s)
            </span>
          </div>
        </div>

        {/* Variant Form */}
        {showVariantForm && (
          <div className="p-6 border-b border-gray-200">
            <VariantForm
  productId={productId}
  variant={editingVariant || undefined}
  productCategoryId={product.category_id} // Pass category ID
  onSubmit={handleVariantSubmit}
  onCancel={() => {
    setShowVariantForm(false);
    setEditingVariant(null);
  }}
  isLoading={false}
/>
          </div>
        )}

        {/* Variants List */}
        <div className="p-6">
  {variants.length > 0 ? (
    <div className="space-y-4">
      {variants.map((variant) => (
        <div
          key={variant.id}
          className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition"
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4">
              {/* Variant Images - Check if variant has images */}
              {/* Note: In your JSON, images are at VariantGroup level, not ProductVariant level */}
              {/* So we need to get images from the parent VariantGroup */}
              {(() => {
                // Find the parent variant group to get images
                const parentGroup = product.variants?.find(group => 
                  group.variants?.some(v => v.id === variant.id)
                );
                
                const variantImages = parentGroup?.images || [];
                
                return variantImages.length > 0 ? (
                  <img
                    src={variantImages[0]}
                    alt={`Variant ${variant.id}`}
                    className="w-16 h-16 object-cover rounded-md"
                  />
                ) : product.images && product.images.length > 0 ? (
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-16 h-16 object-cover rounded-md"
                  />
                ) : (
                  <div className="w-16 h-16 bg-gray-100 rounded-md flex items-center justify-center">
                    <Package className="w-8 h-8 text-gray-400" />
                  </div>
                );
              })()}
              
              {/* Variant Details */}
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <h3 className="font-medium text-gray-900">
                    {variant.label || `Variant #${variant.id}`}
                  </h3>
                  {variant.sku && (
                    <span className="text-sm text-gray-500">SKU: {variant.sku}</span>
                  )}
                </div>
                
                <div className="flex items-center space-x-4 text-sm">
                  <span className="text-gray-700">
                    Price: <span className="font-medium">${Number(variant.price).toFixed(2)}</span>
                  </span>
                  <span className={`px-2 py-1 rounded-full ${
                    variant.stock > 10 ? 'bg-green-100 text-green-800' :
                    variant.stock > 0 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    Stock: {variant.stock}
                  </span>
                </div>
                
                {/* Options */}
                {variant.options && 
                 typeof variant.options === 'object' && 
                 Object.keys(variant.options).length > 0 ? (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {Object.entries(variant.options).map(([key, value]) => (
                      <span
                        key={key}
                        className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                      >
                        {key}: {value}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="mt-2">
                    <span className="text-xs text-gray-400">No options specified</span>
                  </div>
                )}
                
                {/* Show parent group color if available */}
                {(() => {
                  const parentGroup = product.variants?.find(group => 
                    group.variants?.some(v => v.id === variant.id)
                  );
                  return parentGroup?.color ? (
                    <div className="mt-2">
                      <span className="text-xs text-gray-500">
                        Color: {parentGroup.color}
                      </span>
                    </div>
                  ) : null;
                })()}
              </div>
            </div>
            
            {/* Actions */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => {
                  setEditingVariant(variant);
                  setShowVariantForm(true);
                }}
                className="p-1 text-gray-400 hover:text-blue-600 transition"
                title="Edit"
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDeleteVariant(variant.id)}
                className="p-1 text-gray-400 hover:text-red-600 transition"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  ) : (
    <div className="text-center py-8">
      <ShoppingBag className="w-12 h-12 text-gray-400 mx-auto mb-3" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">No variants yet</h3>
      <p className="text-gray-500 mb-4">Add variants to offer different options for this product</p>
      <button
        onClick={() => setShowVariantForm(true)}
        className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
      >
        <Plus className="w-4 h-4 mr-2" />
        Add Your First Variant
      </button>
    </div>
  )}
</div>
      </div>
    </div>
  );
}