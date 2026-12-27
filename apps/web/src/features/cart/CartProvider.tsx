import { useEffect, useState, type ReactNode } from 'react';
import { CartContext } from './CartContext';

function loadCart(): Record<number, number> {
  try {
    const value: unknown = JSON.parse(localStorage.getItem('daily-bread-cart') ?? '{}');
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return Object.fromEntries(
      Object.entries(value).filter(([id, quantity]) =>
        Number.isSafeInteger(Number(id)) && Number(id) > 0 &&
        typeof quantity === 'number' && Number.isSafeInteger(quantity) && quantity > 0 && quantity <= 99),
    );
  } catch {
    return {};
  }
}

export default function CartProvider({ children }: { children: ReactNode }) {
  const [quantities, setQuantities] = useState<Record<number, number>>(loadCart);

  useEffect(() => {
    localStorage.setItem('daily-bread-cart', JSON.stringify(quantities));
  }, [quantities]);

  const setQuantity = (productId: number, quantity: number) => {
    setQuantities((current) => {
      const next = { ...current };
      if (quantity <= 0) delete next[productId];
      else next[productId] = Math.min(99, Math.floor(quantity));
      return next;
    });
  };
  const add = (productId: number) => setQuantities((current) => ({
    ...current,
    [productId]: Math.min(99, (current[productId] ?? 0) + 1),
  }));
  const clear = () => setQuantities({});
  const totalItems = Object.values(quantities).reduce((total, quantity) => total + quantity, 0);

  return <CartContext.Provider value={{ quantities, totalItems, add, setQuantity, clear }}>{children}</CartContext.Provider>;
}
