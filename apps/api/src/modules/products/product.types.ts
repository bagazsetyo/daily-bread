import type { RowDataPacket } from 'mysql2';

export interface ProductRow extends RowDataPacket {
  id: number;
  sku: string;
  name: string;
  price: string;
  image_url: string | null;
  is_active: number;
  updated_at: Date;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  price: number;
  imageUrl: string | null;
}

export interface AdminProduct extends Product {
  isActive: boolean;
  updatedAt: Date;
}
