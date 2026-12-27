import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App as AntdApp, Button, Descriptions, Drawer, Spin, Tooltip } from 'antd';
import { EyeOutlined } from '@ant-design/icons';
import { useSearchParams } from 'react-router-dom';
import { adminOrderService } from '../../shared/api/admin/order.service';
import type { AdminOrder, FulfillmentStatus } from '../../shared/types';
import { apiErrorMessage } from '../../shared/utils/apiError';
import DataTable from '../../shared/components/DataTable';
import PageHeader from '../../shared/components/PageHeader';
import { formatCurrency } from '../../shared/utils/currency';
import { formatDateShort } from '../../shared/utils/date';
import OrderProgress from '../orders/OrderProgress';
import { fulfillmentSteps, nextFulfillmentStatus } from '../orders/orderStatus';
import { orderFilters } from './orderFilters';
import { FulfillmentTag, PaymentTag } from './StatusTags';

export default function OrdersPage() {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const filter = orderFilters[params.get('status') ?? ''];
  const orderParam = Number(params.get('order'));
  const selectedId = Number.isSafeInteger(orderParam) && orderParam > 0 ? orderParam : null;
  const selectOrder = (id: number | null) => {
    advanceOrder.reset();
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (id) next.set('order', String(id)); else next.delete('order');
      return next;
    }, { replace: true });
  };
  const orders = useQuery({ queryKey: ['admin', 'orders'], queryFn: adminOrderService.getAll });
  const detail = useQuery({ queryKey: ['admin', 'order', selectedId], queryFn: () => adminOrderService.getById(selectedId!), enabled: selectedId !== null });
  const advanceOrder = useMutation({
    mutationFn: ({ id, status }: { id: number; status: FulfillmentStatus }) => adminOrderService.updateStatus(id, status),
    onSuccess: async (_, { id }) => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'order', id] });
      message.success('Status pesanan diperbarui.');
    },
  });

  const keyword = search.trim().toLowerCase();
  const rows = (orders.data ?? []).filter((order) => (!filter || filter.match(order)) &&
    `#${order.id} ${order.customerName} ${order.customerEmail}`.toLowerCase().includes(keyword));
  const order = detail.data;
  const nextStatus = order ? nextFulfillmentStatus(order.fulfillmentStatus) : null;
  const nextStep = fulfillmentSteps.find((step) => step.status === nextStatus);

  return <div className="admin-page">
    <PageHeader title={filter?.label ?? 'Pesanan'} description="Menampilkan maksimal 100 pesanan terbaru." searchValue={search} searchPlaceholder="Cari pelanggan atau nomor…" onSearch={setSearch} />
    {orders.isError && <Alert type="error" title="Data gagal dimuat. Coba muat ulang halaman." showIcon className="form-alert" />}
    <DataTable<AdminOrder> rowKey="id" loading={orders.isPending} dataSource={rows} scroll={{ x: 860 }} locale={{ emptyText: 'Tidak ada pesanan yang cocok.' }} columns={[
      { title: 'No.', dataIndex: 'id', width: 70, render: (id: number) => <strong>#{id}</strong> },
      { title: 'Pelanggan', dataIndex: 'customerName', render: (name: string, row) => <div className="customer-cell"><strong>{name}</strong><small>{row.customerEmail}</small></div> },
      { title: 'Total', dataIndex: 'totalAmount', sorter: (a, b) => a.totalAmount - b.totalAmount, render: (amount: number) => <span className="nowrap">{formatCurrency(amount)}</span> },
      { title: 'Pembayaran', dataIndex: 'paymentStatus', render: (status: string) => <PaymentTag status={status} /> },
      { title: 'Status pesanan', dataIndex: 'fulfillmentStatus', render: (status: FulfillmentStatus) => <FulfillmentTag status={status} /> },
      { title: 'Dibuat', dataIndex: 'createdAt', render: (date: string) => <span className="nowrap">{formatDateShort(date)}</span> },
      { title: 'Aksi', key: 'actions', width: 90, render: (_: unknown, row) => <Tooltip title="Detail & status"><Button type="text" icon={<EyeOutlined />} onClick={() => selectOrder(row.id)} aria-label={`Detail pesanan #${row.id}`} /></Tooltip> },
    ]} />

    <Drawer title={selectedId ? `Pesanan #${selectedId}` : 'Detail pesanan'} open={selectedId !== null} onClose={() => selectOrder(null)} size="min(480px, 100vw)">
      {selectedId !== null && detail.isPending && <div className="state"><Spin /></div>}
      {detail.isError && <Alert type="error" showIcon title={apiErrorMessage(detail.error)} />}
      {order && <div className="admin-order-detail">
        <Descriptions size="small" column={1} items={[
          { key: 'customer', label: 'Pelanggan', children: order.customerName },
          { key: 'email', label: 'Email', children: order.customerEmail },
          { key: 'created', label: 'Dibuat', children: formatDateShort(order.createdAt) },
          { key: 'total', label: 'Total', children: <strong>{formatCurrency(order.totalAmount)}</strong> },
          { key: 'payment', label: 'Pembayaran', children: <PaymentTag status={order.paymentStatus} /> },
        ]} />
        {advanceOrder.isError && <Alert type="error" showIcon title={apiErrorMessage(advanceOrder.error)} />}
        {nextStep && order.paymentStatus === 'paid' && <Button type="primary" size="large" icon={<nextStep.icon />} loading={advanceOrder.isPending} onClick={() => advanceOrder.mutate({ id: order.id, status: nextStep.status })} block>
          Tandai: {nextStep.title}
        </Button>}
        {order.paymentStatus !== 'paid' && <Alert type="info" showIcon title="Proses pesanan dapat dimulai setelah pembayaran terkonfirmasi." />}
        {!nextStep && order.fulfillmentStatus === 'delivered' && <Alert type="success" showIcon title="Pesanan sudah selesai dikirim." />}
        <h3>Perjalanan pesanan</h3>
        <OrderProgress status={order.fulfillmentStatus} history={order.history} />
      </div>}
    </Drawer>
  </div>;
}
