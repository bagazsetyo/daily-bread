import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert, Button } from 'antd';
import { ExportOutlined } from '@ant-design/icons';
import { useSearchParams } from 'react-router-dom';
import { adminImportService } from '../../shared/api/admin/import.service';
import type { ImportHistory } from '../../shared/types';
import DataTable from '../../shared/components/DataTable';
import PageHeader from '../../shared/components/PageHeader';
import { formatDateShort } from '../../shared/utils/date';
import OrderSyncSwitch from './OrderSyncSwitch';
import { ImportTag } from './StatusTags';

const titles: Record<string, string> = { success: 'Sinkronisasi berhasil', failed: 'Sinkronisasi gagal' };
const n8nUrl = import.meta.env.VITE_N8N_URL ?? 'http://localhost:5678';

export default function ImportsPage() {
  const [params] = useSearchParams();
  const [search, setSearch] = useState('');
  const status = params.get('status') ?? '';
  // Impor berjalan di n8n, jadi halaman ini memeriksa data baru secara berkala.
  const imports = useQuery({ queryKey: ['admin', 'imports'], queryFn: adminImportService.getAll, refetchInterval: 15_000 });

  const keyword = search.trim().toLowerCase();
  const rows = (imports.data ?? []).filter((item) => (!titles[status] || item.status === status) &&
    `${item.sourceFile ?? ''} ${item.message ?? ''}`.toLowerCase().includes(keyword));

  return <div className="admin-page">
    <PageHeader title={titles[status] ?? 'Riwayat sinkronisasi'} description="100 impor katalog terbaru dari n8n, diperbarui otomatis." searchValue={search} searchPlaceholder="Cari file atau alasan…" onSearch={setSearch}
      extra={<Button icon={<ExportOutlined />} href={n8nUrl} target="_blank" rel="noreferrer">Buka n8n</Button>} />
    <OrderSyncSwitch />
    {imports.isError && <Alert type="error" title="Data gagal dimuat. Coba muat ulang halaman." showIcon className="form-alert" />}
    <DataTable<ImportHistory> rowKey="id" loading={imports.isPending} dataSource={rows} locale={{ emptyText: 'Tidak ada riwayat yang cocok.' }} columns={[
      { title: 'Waktu', dataIndex: 'createdAt', width: 160, render: (date: string) => <span className="nowrap">{formatDateShort(date)}</span> },
      { title: 'Status', dataIndex: 'status', width: 95, render: (value: ImportHistory['status']) => <ImportTag status={value} /> },
      { title: 'Hasil', dataIndex: 'message', render: (message: string | null, row) => row.status === 'success' ? `${row.importedCount} produk disimpan` : message ?? 'Alasan tidak tercatat' },
      { title: 'File', dataIndex: 'sourceFile', width: 210, render: (file: string | null) => file ?? 'Tanpa nama' },
    ]} />
  </div>;
}
