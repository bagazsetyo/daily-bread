export interface AdminProduct {
  id: number;
  sku: string;
  name: string;
  price: number;
  imageUrl: string | null;
  isActive: boolean;
  updatedAt: string;
}
