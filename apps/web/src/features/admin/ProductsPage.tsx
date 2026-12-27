import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App as AntdApp, Button, Popconfirm, Space, Tag, Tooltip } from 'antd';
import { EditOutlined, EyeInvisibleOutlined } from '@ant-design/icons';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { adminProductService } from '../../shared/api/admin/product.service';
import type { AdminProduct } from '../../shared/types';
import { apiErrorMessage } from '../../shared/utils/apiError';
import DataTable from '../../shared/components/DataTable';
import PageHeader from '../../shared/components/PageHeader';
import ProductImage from '../../shared/components/ProductImage';
import { formatCurrency } from '../../shared/utils/currency';
import { formatDateShort } from '../../shared/utils/date';

export default function ProductsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();
  const [params] = useSearchParams();
  const status = params.get('status');
  const [search, setSearch] = useState('');
  const products = useQuery({ queryKey: ['admin', 'products'], queryFn: adminProductService.getAll });

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
    await queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
    await queryClient.invalidateQueries({ queryKey: ['products'] });
  };
  const deleteProduct = useMutation({
    mutationFn: adminProductService.delete,
    onSuccess: async () => { await refresh(); message.success('Produk dinonaktifkan.'); },
  });

  const keyword = search.trim().toLowerCase();
  const rows = (products.data ?? []).filter((product) =>
    (status === 'active' ? product.isActive : status === 'inactive' ? !product.isActive : true) &&
    `${product.sku} ${product.name}`.toLowerCase().includes(keyword));

  return <div className="admin-page">
    <PageHeader title="Produk" description="Atur nama, harga, dan produk yang tampil di katalog." searchValue={search} searchPlaceholder="Cari nama atau SKU…" onSearch={setSearch} onCreate={() => navigate('/admin/products/new')} createLabel="Tambah produk" />
    {products.isError && <Alert type="error" title="Data gagal dimuat. Coba muat ulang halaman." showIcon className="form-alert" />}
    {deleteProduct.isError && <Alert type="error" showIcon title={apiErrorMessage(deleteProduct.error)} className="form-alert" />}
    <DataTable<AdminProduct> rowKey="id" loading={products.isPending} dataSource={rows} locale={{ emptyText: 'Tidak ada produk yang cocok.' }} columns={[
      { title: 'Produk', dataIndex: 'name', sorter: (a, b) => a.name.localeCompare(b.name), render: (name: string, product) => <div className="product-cell">
        <ProductImage imageUrl={product.imageUrl} name={name} /><span><strong>{name}</strong><small>{product.sku}</small></span>
      </div> },
      { title: 'Harga', dataIndex: 'price', sorter: (a, b) => a.price - b.price, render: (price: number) => <span className="nowrap">{formatCurrency(price)}</span> },
      { title: 'Status', dataIndex: 'isActive', render: (active: boolean) => <Tag color={active ? 'green' : 'default'}>{active ? 'Aktif' : 'Nonaktif'}</Tag> },
      { title: 'Diperbarui', dataIndex: 'updatedAt', render: (date: string) => <span className="nowrap">{formatDateShort(date)}</span> },
      { title: 'Aksi', key: 'actions', width: 110, render: (_: unknown, product) => <Space size={4}>
        <Tooltip title="Ubah"><Button type="text" icon={<EditOutlined />} aria-label={`Ubah ${product.name}`} onClick={() => navigate(`/admin/products/${product.id}`)} /></Tooltip>
        {product.isActive && <Popconfirm title="Nonaktifkan produk ini?" description="Produk tidak tampil di katalog, pesanan lama tetap tersimpan." okText="Nonaktifkan" cancelText="Batal" onConfirm={() => deleteProduct.mutate(product.id)}>
          <Tooltip title="Nonaktifkan"><Button type="text" danger icon={<EyeInvisibleOutlined />} aria-label={`Nonaktifkan ${product.name}`} loading={deleteProduct.isPending && deleteProduct.variables === product.id} /></Tooltip>
        </Popconfirm>}
      </Space> },
    ]} />

  </div>;
}
