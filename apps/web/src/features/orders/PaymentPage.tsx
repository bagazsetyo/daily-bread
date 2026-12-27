import { useMutation, useQuery } from '@tanstack/react-query';
import { Alert, Button, Card, Spin, Tag } from 'antd';
import { SafetyCertificateOutlined } from '@ant-design/icons';
import { Link, useParams } from 'react-router-dom';
import { orderService } from '../../shared/api/shop/order.service';
import { apiErrorMessage } from '../../shared/utils/apiError';
import OrderDetails from './OrderDetails';

export default function PaymentPage() {
  const { id: rawId } = useParams();
  const id = Number(rawId);
  const validId = Number.isSafeInteger(id) && id > 0;
  const { data: order, isPending, isError, error } = useQuery({
    queryKey: ['order', id], queryFn: () => orderService.getById(id), enabled: validId,
  });
  const payment = useMutation({
    mutationFn: () => orderService.createPaymentSession(id),
    onSuccess: ({ redirectUrl }) => window.location.assign(redirectUrl),
  });

  if (!validId) return <section className="flow-page"><Alert type="error" title="ID pesanan tidak valid." showIcon /></section>;
  return <section className="flow-page">
    <Link to={`/orders/${id}`} className="back-link">← Lihat status pesanan</Link>
    <p className="eyebrow">Pembayaran pesanan #{id}</p>
    <h1>Pembayaran</h1>
    {isPending && <div className="state"><Spin size="large" /></div>}
    {isError && <Alert type="error" title={apiErrorMessage(error)} showIcon />}
    {order && <div className="flow-grid">
      <Card title="Pembayaran Midtrans" className="flow-card">
        {order.status === 'paid' ? <>
          <Tag color="green">Sudah dibayar</Tag>
          <p>Pembayaran pesanan ini berhasil.</p>
          <Link to={`/orders/${id}`}>Lihat perkembangan pesanan →</Link>
        </> : <>
          <Tag color={order.paymentStatus === 'failed' ? 'red' : 'gold'}>{order.paymentStatus === 'failed' ? 'Pembayaran sebelumnya gagal' : 'Menunggu pembayaran'}</Tag>
          <p>Bayar dengan metode yang tersedia melalui halaman aman Midtrans.</p>
          {payment.isError && <Alert type="error" title={apiErrorMessage(payment.error)} showIcon className="form-alert" />}
          <Button type="primary" size="large" icon={<SafetyCertificateOutlined />} loading={payment.isPending} onClick={() => payment.mutate()} block>
            Lanjut ke pembayaran
          </Button>
          <p className="flow-note">Status akan diperbarui otomatis setelah Midtrans mengonfirmasi pembayaran.</p>
        </>}
      </Card>
      <OrderDetails order={order} />
    </div>}
  </section>;
}
