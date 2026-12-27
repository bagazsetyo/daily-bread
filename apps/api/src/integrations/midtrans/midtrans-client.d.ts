declare module 'midtrans-client' {
  interface ClientOptions { isProduction: boolean; serverKey: string; clientKey?: string }
  interface TransactionResult { token: string; redirect_url: string }
  interface NotificationResult {
    order_id: string;
    transaction_id: string;
    transaction_status: string;
    fraud_status?: string;
    gross_amount: string;
    status_code: string;
  }
  interface SnapClient {
    transaction: { notification(payload: Record<string, unknown>): Promise<NotificationResult> };
    createTransaction(parameter: Record<string, unknown>): Promise<TransactionResult>;
  }
  const MidtransClient: { Snap: new (options: ClientOptions) => SnapClient };
  export default MidtransClient;
}
