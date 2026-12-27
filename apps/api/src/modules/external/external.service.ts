import { setTimeout as wait } from 'node:timers/promises';
import { env } from '../../config/env.js';
import { externalRepository } from './external.repository.js';
import type { OrderSyncSetting } from './external.types.js';

const retryDelays = [5_000, 30_000];
let running = false;
let queued = false;

/** n8n answers after the spreadsheet is written, so the next call never overlaps this one. */
async function callWorkflow(): Promise<void> {
  const response = await fetch(env.N8N_ORDERS_WEBHOOK_URL, { method: 'POST', signal: AbortSignal.timeout(60_000) });
  if (response.status === 404) throw new Error('n8n workflow "Daily Bread - Orders to Google Sheets" is not active.');
  if (!response.ok) throw new Error(`n8n answered HTTP ${response.status}. Check Executions in n8n.`);
}

async function callWithRetry(): Promise<void> {
  for (const delay of [...retryDelays, null]) {
    try {
      // Checked on every attempt, so switching off also stops pending retries.
      if (!(await externalRepository.isOrderSyncEnabled())) return;
      await callWorkflow();
      return;
    } catch (error) {
      if (delay === null) {
        console.error('Order sync to n8n failed; the next order change will retry it.', error);
        return;
      }
      await wait(delay, undefined, { ref: false });
    }
  }
}

async function run(): Promise<void> {
  running = true;
  do {
    queued = false;
    await callWithRetry();
  } while (queued);
  running = false;
}

export const externalService = {
  /**
   * Asks n8n to copy recent orders to the spreadsheet. Call it after the database commit.
   * It returns at once and never throws, so an n8n problem cannot break an order.
   * n8n reads all recent orders itself, so calls that arrive during a sync are merged into one.
   */
  syncOrders(): void {
    if (!env.N8N_ORDERS_WEBHOOK_URL) return;
    queued = true;
    if (!running) void run();
  },

  async getOrderSync(): Promise<OrderSyncSetting> {
    return { enabled: await externalRepository.isOrderSyncEnabled(), configured: env.N8N_ORDERS_WEBHOOK_URL !== '' };
  },

  async setOrderSync(enabled: boolean): Promise<OrderSyncSetting> {
    await externalRepository.setOrderSyncEnabled(enabled);
    // Catch up with orders that changed while the sync was off.
    if (enabled) this.syncOrders();
    return this.getOrderSync();
  },
};
