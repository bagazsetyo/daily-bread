import { useQuery } from '@tanstack/react-query';
import { Alert, Card, Spin, Tag } from 'antd';
import { Link, useParams } from 'react-router-dom';
import { orderService } from '../../shared/api/shop/order.service';
import { apiErrorMessage } from '../../shared/utils/apiError';
import OrderDetails from './OrderDetails';
import { formatDateTime } from '../../shared/utils/date';
import OrderProgress from './OrderProgress';
import { fulfillmentLabel } from './orderStatus';

const statusText = {
  pending: 'Menunggu pembayaran',
  paid: 'Pembayaran berhasil',
  payment_failed: 'Pembayaran gagal',
};

export default function OrderPage() {
  const { id: rawId } = useParams();
  const id = Number(rawId);
  const validId = Number.isSafeInteger(id) && id > 0;
  const { data: order, isPending, isError, error } = useQuery({
    queryKey: ['order', id], queryFn: () => orderService.getById(id), enabled: validId,
    refetchInterval: (query) => query.state.data?.fulfillmentStatus === 'delivered' ? false : 5000,
  });

  if (!validId) return <section className="flow-page"><Alert type="error" title="ID pesanan tidak valid." showIcon /></section>;
  return (
    <section className="flow-page">
      <Link to="/" className="back-link">← Kembali ke menu</Link>
      <h1>Status pesanan</h1>
      {isPending && <div className="state"><Spin size="large" /></div>}
      {isError && <Alert type="error" title={apiErrorMessage(error)} showIcon />}
      {order && <div className="order-status-layout">
        <Card title="Perjalanan pesanan" className="flow-card">
          <Tag color={order.status === 'paid' ? 'green' : order.status === 'payment_failed' ? 'red' : 'gold'}>{statusText[order.status]}</Tag>
          <p className="order-created">Dibuat {formatDateTime(order.createdAt)}</p>
          {order.status === 'payment_failed' && <Alert type="warning" showIcon title="Pembayaran belum berhasil." description={<Link to={`/payment/${id}`}>Coba pembayaran lagi</Link>} style={{ margin: '16px 0' }} />}
          {order.status === 'pending' && <p className="flow-note"><Link to={`/payment/${id}`}>Lanjutkan pembayaran →</Link></p>}
          <div className="order-current-state">Status pesanan: <strong>{fulfillmentLabel(order.fulfillmentStatus)}</strong></div>
          <OrderProgress status={order.fulfillmentStatus} history={order.history} />
        </Card>
        <OrderDetails order={order} />
      </div>}
    </section>
  );
}
