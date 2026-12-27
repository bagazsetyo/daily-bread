import { Tag } from 'antd';
import type { FulfillmentStatus, ImportHistory } from '../../shared/types';
import { fulfillmentLabel, fulfillmentSteps } from '../orders/orderStatus';

export function PaymentTag({ status }: { status: string }) {
  if (status === 'paid') return <Tag color="green">Lunas</Tag>;
  if (status === 'failed') return <Tag color="red">Gagal</Tag>;
  return <Tag color="gold">Menunggu</Tag>;
}

export function ImportTag({ status }: { status: ImportHistory['status'] }) {
  return status === 'success' ? <Tag color="green">Berhasil</Tag> : <Tag color="red">Gagal</Tag>;
}

export function FulfillmentTag({ status }: { status: FulfillmentStatus }) {
  const step = fulfillmentSteps.find((item) => item.status === status);
  return <Tag icon={step ? <step.icon /> : undefined} color={status === 'delivered' ? 'green' : status === 'awaiting_payment' ? 'gold' : 'blue'}>{fulfillmentLabel(status)}</Tag>;
}
