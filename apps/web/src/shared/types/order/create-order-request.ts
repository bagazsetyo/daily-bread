export interface CreateOrderRequest {
  name: string;
  email: string;
  items: { productId: number; quantity: number }[];
}
