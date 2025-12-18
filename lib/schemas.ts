import { z } from 'zod';

export const productSchema = z.object({
  name: z.string().min(1, 'Product name is required').max(255),
  description: z.string().max(1000).optional(),
  price: z.number().min(0, 'Price must be positive').max(999999.99),
  old_price: z.number().min(0).max(999999.99).optional(),
  brand: z.string().max(100).optional(),
  stock: z.number().int().min(0, 'Stock must be 0 or greater').default(0),
  is_featured: z.boolean().default(false),
  status: z.enum(['active', 'inactive']).default('active'),
  category_id: z.number().min(1, 'Category is required'),
});

export const variantSchema = z.object({
  sku: z.string().max(50).optional(),
  price: z.number().min(0).max(999999.99).optional(),
  stock: z.number().int().min(0, 'Stock must be 0 or greater').default(0),
  options: z.object({}).catchall(z.string()).default({}),
});

export type ProductFormInput = z.infer<typeof productSchema>;
export type VariantFormInput = z.infer<typeof variantSchema>;