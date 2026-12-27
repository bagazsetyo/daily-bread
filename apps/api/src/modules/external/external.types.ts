import type { RowDataPacket } from 'mysql2';

export interface SettingRow extends RowDataPacket {
  value: string;
}

export interface OrderSyncSetting {
  /** The switch on the admin page. */
  enabled: boolean;
  /** False when N8N_ORDERS_WEBHOOK_URL is empty, so the switch has no effect. */
  configured: boolean;
}
