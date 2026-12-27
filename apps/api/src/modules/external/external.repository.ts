import { database } from '../../database/pool.js';
import type { SettingRow } from './external.types.js';

const orderSyncKey = 'order_sync_enabled';

export const externalRepository = {
  /** On by default: the row only exists after an admin used the switch. */
  async isOrderSyncEnabled(): Promise<boolean> {
    const [rows] = await database.execute<SettingRow[]>('SELECT value FROM app_settings WHERE name = ?', [orderSyncKey]);
    return rows[0]?.value !== 'false';
  },

  async setOrderSyncEnabled(enabled: boolean): Promise<void> {
    await database.execute(
      'INSERT INTO app_settings (name, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)',
      [orderSyncKey, String(enabled)],
    );
  },
};
