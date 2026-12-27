import { Steps } from 'antd';
import type { FulfillmentStatus, OrderStatusHistory } from '../../shared/types';
import { formatDateTime } from '../../shared/utils/date';
import { fulfillmentSteps } from './orderStatus';

export default function OrderProgress({ status, history }: { status: FulfillmentStatus; history: OrderStatusHistory[] }) {
  const current = Math.max(0, fulfillmentSteps.findIndex((step) => step.status === status));
  return <Steps
    className="order-progress"
    orientation="vertical"
    current={current}
    items={fulfillmentSteps.map((step, index) => {
      const event = history.find((item) => item.status === step.status);
      return {
        title: step.title,
        icon: <step.icon />,
        content: event
          ? <span className="order-progress-event"><time>{formatDateTime(event.createdAt)}</time>{event.note && <small>{event.note}</small>}</span>
          : index < current ? 'Tahap selesai' : index === current ? 'Status terkini' : undefined,
        status: index < current ? 'finish' : index === current ? 'process' : 'wait',
      };
    })}
  />;
}
