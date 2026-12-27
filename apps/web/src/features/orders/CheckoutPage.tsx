import { useMutation, useQuery } from '@tanstack/react-query';
import { Alert, Button, Card, Empty, Form, Input, Spin } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../cart/useCart';
import { orderService } from '../../shared/api/shop/order.service';
import { productService } from '../../shared/api/shop/product.service';
import { apiErrorMessage } from '../../shared/utils/apiError';
import ProductImage from '../../shared/components/ProductImage';
import { formatCurrency } from '../../shared/utils/currency';

interface CustomerInput { name: string; email: string }

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { quantities, clear } = useCart();
  const { data: products = [], isPending, isError } = useQuery({ queryKey: ['products'], queryFn: productService.getAll });
  const productById = new Map(products.map((product) => [product.id, product]));
  const items = Object.entries(quantities).map(([id, quantity]) => ({
    productId: Number(id), quantity, product: productById.get(Number(id)),
  }));
  const unavailable = items.some((item) => !item.product);
  const total = items.reduce((sum, item) => sum + (item.product?.price ?? 0) * item.quantity, 0);
  const checkout = useMutation({
    mutationFn: orderService.create,
    onSuccess: (order) => { clear(); navigate(`/payment/${order.id}`); },
  });

  return (
    <section className="flow-page">
      <Link to="/#cart" className="back-link">← Kembali ke keranjang</Link>
      <p className="eyebrow">Langkah 1 dari 2</p>
      <h1>Checkout</h1>
      {isPending && <div className="state"><Spin size="large" /></div>}
      {isError && <Alert type="error" title="Katalog belum dapat dimuat." showIcon />}
      {!isPending && !isError && items.length === 0 && <Card><Empty description="Keranjang masih kosong"><Link to="/">Lihat menu</Link></Empty></Card>}
      {!isPending && !isError && unavailable && <Alert type="warning" title="Ada produk yang tidak tersedia. Hapus dari keranjang sebelum checkout." showIcon />}
      {!isPending && !isError && items.length > 0 && !unavailable && (
        <div className="flow-grid">
          <Card title="Data pemesan" className="flow-card">
            {checkout.isError && <Alert type="error" title={apiErrorMessage(checkout.error)} showIcon className="form-alert" />}
            <Form<CustomerInput> layout="vertical" onFinish={(values) => checkout.mutate({
              ...values,
              items: items.map(({ productId, quantity }) => ({ productId, quantity })),
            })}>
              <Form.Item name="name" label="Nama lengkap" rules={[{ required: true, whitespace: true, message: 'Nama wajib diisi.' }]}>
                <Input size="large" maxLength={120} placeholder="Nama pemesan" autoComplete="name" />
              </Form.Item>
              <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email', message: 'Masukkan email yang valid.' }]}>
                <Input size="large" type="email" maxLength={254} placeholder="nama@email.com" autoComplete="email" />
              </Form.Item>
              <Button type="primary" htmlType="submit" size="large" loading={checkout.isPending} block>Buat pesanan</Button>
            </Form>
          </Card>
          <Card title="Ringkasan pesanan" className="flow-card">
            {items.map((item) => <div className="summary-line" key={item.productId}>
              <ProductImage imageUrl={item.product!.imageUrl} name={item.product!.name} />
              <span>{item.product!.name}<small>{item.quantity} × {formatCurrency(item.product!.price)}</small></span><strong>{formatCurrency(item.product!.price * item.quantity)}</strong>
            </div>)}
            <div className="summary-total"><span>Total</span><strong>{formatCurrency(total)}</strong></div>
            <p className="flow-note">Harga akhir dihitung ulang oleh server saat pesanan dibuat.</p>
          </Card>
        </div>
      )}
    </section>
  );
}
