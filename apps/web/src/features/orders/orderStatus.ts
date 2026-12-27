import { CheckCircleOutlined, ClockCircleOutlined, CarOutlined, FireOutlined, InboxOutlined, SmileOutlined } from '@ant-design/icons';
import type { ComponentType } from 'react';
import type { FulfillmentStatus } from '../../shared/types';

export const fulfillmentSteps: { status: FulfillmentStatus; title: string; icon: ComponentType }[] = [
  { status: 'awaiting_payment', title: 'Menunggu pembayaran', icon: ClockCircleOutlined },
  { status: 'confirmed', title: 'Pesanan dikonfirmasi', icon: CheckCircleOutlined },
  { status: 'preparing', title: 'Sedang disiapkan', icon: FireOutlined },
  { status: 'ready', title: 'Siap dikirim', icon: InboxOutlined },
  { status: 'in_delivery', title: 'Dalam pengiriman', icon: CarOutlined },
  { status: 'delivered', title: 'Pesanan selesai', icon: SmileOutlined },
];

export function nextFulfillmentStatus(status: FulfillmentStatus): FulfillmentStatus | null {
  const index = fulfillmentSteps.findIndex((step) => step.status === status);
  return fulfillmentSteps[index + 1]?.status ?? null;
}

export function fulfillmentLabel(status: FulfillmentStatus): string {
  return fulfillmentSteps.find((step) => step.status === status)?.title ?? 'Status tidak diketahui';
}
