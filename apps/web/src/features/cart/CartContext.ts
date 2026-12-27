import { createContext } from 'react';

export interface CartValue {
  quantities: Record<number, number>;
  totalItems: number;
  add: (productId: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  clear: () => void;
}

export const CartContext = createContext<CartValue | null>(null);
