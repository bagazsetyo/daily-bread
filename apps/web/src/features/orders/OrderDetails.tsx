import { useQuery } from '@tanstack/react-query';
import { Card } from 'antd';
import { productService } from '../../shared/api/shop/product.service';
import type { Order } from '../../shared/types';
import ProductImage from '../../shared/components/ProductImage';
import { formatCurrency } from '../../shared/utils/currency';

export default function OrderDetails({ order }: { order: Order }) {
  // Item pesanan tidak membawa foto, jadi foto dicocokkan lewat katalog aktif.
  const { data: products } = useQuery({ queryKey: ['products'], queryFn: productService.getAll });
  return (
    <Card title={`Pesanan #${order.id}`} className="flow-card">
      {order.items.map((item) => (
        <div className="summary-line" key={item.productId}>
          <ProductImage imageUrl={products?.find((product) => product.id === item.productId)?.imageUrl} name={item.name} />
          <span>{item.name}<small>{item.quantity} × {formatCurrency(item.unitPrice)}</small></span>
          <strong>{formatCurrency(item.subtotal)}</strong>
        </div>
      ))}
      <div className="summary-total"><span>Total</span><strong>{formatCurrency(order.totalAmount)}</strong></div>
    </Card>
  );
}
