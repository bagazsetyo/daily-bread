import { MinusOutlined, PlusOutlined } from '@ant-design/icons';
import { useCart } from './useCart';

export default function QuantityStepper({ productId, name }: { productId: number; name: string }) {
  const { quantities, setQuantity } = useCart();
  const quantity = quantities[productId] ?? 0;
  return <div className="stepper" role="group" aria-label={`Jumlah ${name}`}>
    <button type="button" onClick={() => setQuantity(productId, quantity - 1)} aria-label={`Kurangi ${name}`}><MinusOutlined /></button>
    <span aria-live="polite">{quantity}</span>
    <button type="button" onClick={() => setQuantity(productId, quantity + 1)} disabled={quantity >= 99} aria-label={`Tambah ${name}`}><PlusOutlined /></button>
  </div>;
}
