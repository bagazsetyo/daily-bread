import { useEffect, useState } from 'react';
import { DeleteOutlined, UploadOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App as AntdApp, Breadcrumb, Button, Form, Input, InputNumber, Skeleton, Switch, Upload } from 'antd';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { adminProductService } from '../../shared/api/admin/product.service';
import type { AdminProduct, SaveProductRequest } from '../../shared/types';
import { apiErrorMessage } from '../../shared/utils/apiError';
import ProductImage from '../../shared/components/ProductImage';

type ProductFormValues = Omit<SaveProductRequest, 'imageUrl'>;

const photoTypes = ['image/jpeg', 'image/png', 'image/webp'];
const maxPhotoSize = 5 * 1024 * 1024;

function ProductForm({ product }: { product?: AdminProduct }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { message } = AntdApp.useApp();
  const [form] = Form.useForm<ProductFormValues>();
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? null);
  // Foto yang dipilih tetapi belum diunggah; baru dikirim saat produk disimpan.
  const [photo, setPhoto] = useState<{ file: File; preview: string } | null>(null);
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.preview); }, [photo]);

  const choosePhoto = (file: File) => {
    if (!photoTypes.includes(file.type)) message.error('Foto harus berupa file JPG, PNG, atau WebP.');
    else if (file.size > maxPhotoSize) message.error('Ukuran foto maksimal 5 MB.');
    else setPhoto({ file, preview: URL.createObjectURL(file) });
    return Upload.LIST_IGNORE;
  };
  const removePhoto = () => { setPhoto(null); setImageUrl(null); };

  const save = useMutation({
    mutationFn: async (values: ProductFormValues) => {
      let savedUrl = imageUrl;
      if (photo) {
        savedUrl = (await adminProductService.uploadImage(photo.file)).imageUrl;
        // Jika penyimpanan gagal, percobaan berikutnya tidak mengunggah ulang.
        setImageUrl(savedUrl);
        setPhoto(null);
      }
      const input = { ...values, imageUrl: savedUrl };
      return product ? adminProductService.update(product.id, input) : adminProductService.create(input);
    },
    onSuccess: async () => {
      await Promise.all([['admin', 'products'], ['admin', 'overview'], ['products']].map((queryKey) => queryClient.invalidateQueries({ queryKey })));
      message.success(product ? 'Produk diperbarui.' : 'Produk ditambahkan.');
      navigate('/admin/products');
    },
  });

  return <Form form={form} layout="vertical" className="product-form" onFinish={(values) => save.mutate({ ...values, price: Number(values.price) })}
    initialValues={product ? { sku: product.sku, name: product.name, price: product.price, isActive: product.isActive } : { isActive: true }}>
    <section className="form-card">
      <h2>Informasi produk</h2>
      <p className="section-copy">SKU dipakai untuk mencocokkan data saat impor katalog dari n8n.</p>
      <div className="form-grid">
        <Form.Item className="span-2" name="name" label="Nama produk" rules={[{ required: true, whitespace: true, message: 'Nama produk wajib diisi.' }, { max: 255, message: 'Nama maksimal 255 karakter.' }]}><Input size="large" placeholder="Roti gandum" /></Form.Item>
        <Form.Item name="sku" label="SKU" rules={[{ required: true, whitespace: true, message: 'SKU wajib diisi.' }, { max: 64, message: 'SKU maksimal 64 karakter.' }]}><Input size="large" placeholder="BR009" /></Form.Item>
        <Form.Item name="price" label="Harga (Rp)" rules={[{ required: true, message: 'Harga wajib diisi.' }]}><InputNumber size="large" min={1} precision={0} placeholder="15000" style={{ width: '100%' }} /></Form.Item>
      </div>
      <div className="switch-setting">
        <label htmlFor="isActive"><strong>Tampilkan di katalog</strong><small>Produk nonaktif tidak bisa dipesan pelanggan.</small></label>
        <Form.Item name="isActive" valuePropName="checked" noStyle><Switch /></Form.Item>
      </div>
      {save.isError && <Alert type="error" showIcon title={apiErrorMessage(save.error)} style={{ marginTop: 18 }} />}
      <div className="form-actions">
        <Button onClick={() => navigate('/admin/products')}>Batal</Button>
        <Button type="primary" htmlType="submit" loading={save.isPending}>{product ? 'Simpan perubahan' : 'Tambah produk'}</Button>
      </div>
    </section>
    <aside className="form-card photo-field">
      <h2>Foto</h2>
      <ProductImage imageUrl={photo?.preview ?? imageUrl} name="produk" />
      <div className="photo-actions">
        <Upload accept={photoTypes.join(',')} showUploadList={false} beforeUpload={choosePhoto} disabled={save.isPending}>
          <Button icon={<UploadOutlined />} disabled={save.isPending}>{photo || imageUrl ? 'Ganti foto' : 'Pilih foto'}</Button>
        </Upload>
        {(photo || imageUrl) && <Button type="text" danger icon={<DeleteOutlined />} onClick={removePhoto} disabled={save.isPending}>Hapus</Button>}
      </div>
      <p>JPG, PNG, atau WebP, maksimal 5 MB. Rasio 4:3 paling pas. Foto tersimpan setelah produk disimpan.</p>
    </aside>
  </Form>;
}

export default function ProductFormPage() {
  const { id } = useParams();
  const products = useQuery({ queryKey: ['admin', 'products'], queryFn: adminProductService.getAll, enabled: id !== undefined });
  const product = products.data?.find((item) => String(item.id) === id);
  const title = id ? 'Ubah produk' : 'Tambah produk';

  return <div className="form-page">
    <Breadcrumb items={[{ title: <Link to="/admin/products">Produk</Link> }, { title }]} />
    <header className="page-toolbar"><div><h1>{title}</h1><p>{id ? product?.name ?? 'Perbarui data produk di katalog.' : 'Isi data produk baru untuk katalog.'}</p></div></header>
    {!id && <ProductForm key="new" />}
    {id && products.isPending && <div className="form-card"><Skeleton active /></div>}
    {id && products.isError && !product && <Alert type="error" showIcon title="Data gagal dimuat. Coba muat ulang halaman." />}
    {id && products.isSuccess && !product && <Alert type="warning" showIcon title="Produk tidak ditemukan." description={<Link to="/admin/products">Kembali ke daftar produk</Link>} />}
    {id && product && <ProductForm key={product.id} product={product} />}
  </div>;
}
