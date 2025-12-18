export interface Product {
  id: number;
  name: string;
  description?: string;
  price: string;
  old_price?: string;
  brand?: string;
  stock: number;
  featured: boolean; // Note: "featured" not "is_featured"
  status: 'active' | 'inactive';
  images: string[];
  variants: VariantGroup[]; // Array of VariantGroup
  thumbnail?: string;
  category_id:number
}

// A variant group (like color variants)
export interface VariantGroup {
  color: string | null;
  images: string[];
  variants: ProductVariant[]; // Array of ProductVariant
}

// Individual variant
export interface ProductVariant {
  id: number;
  label: string | null;
  price: string;
  stock: number;
  options: Record<string, string>;
  sku?: string;
  images?: string[]; // ADD THIS LINE
}
export interface ProductImage {
  id: string;
  url: string;
  filename: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
}

export interface ProductFormData {
  id:number
  name: string;
  description: string;
  price: number;
  old_price?: number;
  brand?: string;
  stock: number;
  featured: boolean;
  status: 'active' | 'inactive';
  category_id: number;
  images: File[];
  remove_image_ids?: string[];
  replace_image_id?: string;
  replace_image?: File;
}

export interface VariantFormData {
  sku?: string;
  price?: number | string; // Accept both number and string
  stock: number;
  options: Record<string, string>;
  images: File[];
  remove_image_ids?: string[];
  replace_image_id?: string;
  replace_image?: File;
}


export type OrderItem = {
  id: number
  quantity: number
  price: number
  total: number
  product: {
    id: number
    name: string
  }
}

export type Order = {
  id: number
  order_number: string
  status: string
  payment_status: string
  payment_method: string
  total_amount: number
  created_at: string
  user: {
    id: number
    email: string
  }
  items: OrderItem[]
}
