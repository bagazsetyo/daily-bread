import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { App as AntdApp, Switch } from 'antd';
import { adminExternalService } from '../../shared/api/admin/external.service';
import { apiErrorMessage } from '../../shared/utils/apiError';

const queryKey = ['admin', 'order-sync'];

function describe(setting?: { enabled: boolean; configured: boolean }): string {
  if (!setting) return 'Memuat pengaturan…';
  if (!setting.configured) return 'N8N_ORDERS_WEBHOOK_URL di .env masih kosong.';
  return setting.enabled ? 'Aktif. Pesanan dikirim lewat n8n setiap ada perubahan.' : 'Mati. Pesanan yang tertunda dikirim saat dinyalakan lagi.';
}

export default function OrderSyncSwitch() {
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();
  const setting = useQuery({ queryKey, queryFn: adminExternalService.getOrderSync });
  const save = useMutation({
    mutationFn: adminExternalService.setOrderSync,
    onSuccess: (data) => {
      queryClient.setQueryData(queryKey, data);
      message.success(data.enabled ? 'Sinkron pesanan dinyalakan.' : 'Sinkron pesanan dimatikan.');
    },
    onError: (error) => message.error(apiErrorMessage(error)),
  });

  return <section className="switch-setting order-sync">
    <label htmlFor="order-sync"><strong>Kirim pesanan ke Google Sheets</strong>
      <small>{setting.isError ? 'Pengaturan gagal dimuat. Coba muat ulang halaman.' : describe(setting.data)}</small></label>
    <Switch id="order-sync" checked={Boolean(setting.data?.enabled && setting.data.configured)} disabled={!setting.data?.configured} loading={setting.isPending || save.isPending} onChange={(enabled) => save.mutate(enabled)} />
  </section>;
}
