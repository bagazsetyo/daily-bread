export interface SaveProductRequest {
  sku: string;
  name: string;
  price: number;
  imageUrl: string | null;
  isActive: boolean;
}
