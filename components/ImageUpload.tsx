'use client';

import { useState, useCallback } from 'react';
import { Upload, X } from 'lucide-react';

interface ImageUploadProps {
  images: File[];
  existingImages?: { id: string; url: string }[];
  onImagesChange: (files: File[]) => void;
  onRemoveExisting?: (id: string) => void;
  onReplaceImage?: (id: string, file: File) => void;
  multiple?: boolean;
  maxImages?: number;
}

export default function ImageUpload({
  images,
  existingImages = [],
  onImagesChange,
  onRemoveExisting,
  onReplaceImage,
  multiple = true,
  maxImages = 10
}: ImageUploadProps) {
  const [dragOver, setDragOver] = useState(false);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    
    const files = Array.from(e.dataTransfer.files).filter(file =>
      file.type.startsWith('image/')
    );
    
    if (multiple) {
      const newImages = [...images, ...files].slice(0, maxImages);
      onImagesChange(newImages);
    } else if (files[0]) {
      onImagesChange([files[0]]);
    }
  }, [images, onImagesChange, multiple, maxImages]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter(file =>
      file.type.startsWith('image/')
    );
    
    if (multiple) {
      const newImages = [...images, ...files].slice(0, maxImages);
      onImagesChange(newImages);
    } else if (files[0]) {
      onImagesChange([files[0]]);
    }
  };

  const removeImage = (index: number) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    onImagesChange(newImages);
  };

  const handleReplace = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onReplaceImage) {
      onReplaceImage(id, file);
    }
  };

  return (
    <div className="space-y-4">
      {/* Existing Images */}
      {existingImages.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">Existing Images</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {existingImages.map((img) => (
              <div key={img.id} className="relative group">
                <img
                  src={img.url}
                  alt="Product"
                  className="w-full h-32 object-cover rounded-lg"
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all rounded-lg flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => onRemoveExisting?.(img.id)}
                    className="opacity-0 group-hover:opacity-100 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  {onReplaceImage && (
                    <label className="opacity-0 group-hover:opacity-100 bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600 transition cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={(e) => handleReplace(img.id, e)}
                      />
                    </label>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600 mb-2">
          Drag & drop images here, or click to select
        </p>
        <p className="text-sm text-gray-500 mb-4">
          {multiple ? `Upload up to ${maxImages} images` : 'Upload one image'}
        </p>
        <label className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition cursor-pointer">
          <Upload className="w-4 h-4 mr-2" />
          Choose Files
          <input
            type="file"
            className="hidden"
            multiple={multiple}
            accept="image/*"
            onChange={handleFileSelect}
          />
        </label>
      </div>

      {/* Preview New Images */}
      {images.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">New Images</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {images.map((file, index) => (
              <div key={index} className="relative group">
                <img
                  src={URL.createObjectURL(file)}
                  alt={`Preview ${index + 1}`}
                  className="w-full h-32 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition opacity-0 group-hover:opacity-100"
                >
                  <X className="w-4 h-4" />
                </button>
                <p className="text-xs text-gray-600 truncate mt-1">
                  {file.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Image Count */}
      <p className="text-sm text-gray-500">
        {images.length} new image{images.length !== 1 ? 's' : ''} selected
        {existingImages.length > 0 && `, ${existingImages.length} existing`}
      </p>
    </div>
  );
}