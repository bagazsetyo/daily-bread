import { useQuery } from '@tanstack/react-query';
import { Alert, Empty, Skeleton } from 'antd';
import { AppstoreOutlined, ArrowRightOutlined, ClockCircleOutlined, FireOutlined, ShoppingOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { adminDashboardService } from '../../shared/api/admin/dashboard.service';
import { adminOrderService } from '../../shared/api/admin/order.service';
import PageHeader from '../../shared/components/PageHeader';
import { formatCurrency } from '../../shared/utils/currency';
import { formatDateShort } from '../../shared/utils/date';
import { orderFilters } from './orderFilters';
import { FulfillmentTag } from './StatusTags';

export default function DashboardPage() {
  const overview = useQuery({ queryKey: ['admin', 'overview'], queryFn: adminDashboardService.getOverview });
  const orders = useQuery({ queryKey: ['admin', 'orders'], queryFn: adminOrderService.getAll });
  const lastSync = overview.data?.lastSync;
  const stages = Object.entries(orderFilters).map(([key, filter]) => ({ key, label: filter.label, count: orders.data?.filter(filter.match).length ?? 0 }));
  const largest = Math.max(1, ...stages.map((stage) => stage.count));
  const toProcess = orders.data ? stages.find((stage) => stage.key === 'process')!.count : '—';

  return <div className="admin-page">
    <PageHeader title="Ringkasan" description="Pantau katalog dan pesanan Daily Bread." />
    {(overview.isError || orders.isError) && <Alert type="error" title="Data gagal dimuat. Coba muat ulang halaman." showIcon className="form-alert" />}
    <section className="metric-grid" aria-label="Ringkasan toko">
      <Link className="metric" to="/admin/orders?status=process"><FireOutlined /><span>Perlu diproses</span><strong>{toProcess}</strong><small>Sudah dibayar, belum dikirim</small></Link>
      <Link className="metric" to="/admin/orders"><ShoppingOutlined /><span>Total pesanan</span><strong>{overview.data?.orderCount ?? '—'}</strong><small>Semua status</small></Link>
      <Link className="metric" to="/admin/products"><AppstoreOutlined /><span>Total produk</span><strong>{overview.data?.productCount ?? '—'}</strong><small>Aktif dan nonaktif</small></Link>
      <Link className="metric" to="/admin/imports"><ClockCircleOutlined /><span>Sinkronisasi terakhir</span>
        <strong className="metric-date">{lastSync ? formatDateShort(lastSync.createdAt) : overview.isPending ? '—' : 'Belum ada'}</strong>
        <small>{lastSync ? `${lastSync.importedCount} produk · ${lastSync.sourceFile ?? 'Sumber manual'}` : 'Katalog dari n8n'}</small>
      </Link>
    </section>
    <div className="dashboard-panels">
      <section className="form-card">
        <div className="card-heading"><h2>Pesanan terbaru</h2><Link to="/admin/orders">Lihat semua <ArrowRightOutlined /></Link></div>
        {orders.isPending && <Skeleton active />}
        {orders.data?.length === 0 && <Empty description="Belum ada pesanan" />}
        {orders.data?.slice(0, 5).map((order) => <Link className="recent-order" key={order.id} to={`/admin/orders?order=${order.id}`}>
          <span><strong>{order.customerName}</strong><small>#{order.id} · {formatDateShort(order.createdAt)}</small></span>
          <FulfillmentTag status={order.fulfillmentStatus} />
          <b>{formatCurrency(order.totalAmount)}</b>
        </Link>)}
      </section>
      <section className="form-card">
        <div className="card-heading"><h2>Status pesanan</h2></div>
        <p className="section-copy">Dari maksimal 100 pesanan terbaru.</p>
        {orders.isPending ? <Skeleton active /> : stages.map((stage) => <Link className="stage" key={stage.key} to={`/admin/orders?status=${stage.key}`}>
          <span>{stage.label}</span><strong>{stage.count}</strong>
          <i aria-hidden="true"><b style={{ width: `${(stage.count / largest) * 100}%` }} /></i>
        </Link>)}
      </section>
    </div>
  </div>;
}
