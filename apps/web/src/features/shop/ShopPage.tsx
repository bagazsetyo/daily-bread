import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Empty, Skeleton } from 'antd';
import { DeleteOutlined, PlusOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import QuantityStepper from '../cart/QuantityStepper';
import { useCart } from '../cart/useCart';
import { productService } from '../../shared/api/shop/product.service';
import ProductImage from '../../shared/components/ProductImage';
import { formatCurrency } from '../../shared/utils/currency';

export default function ShopPage() {
  const navigate = useNavigate();
  const { quantities, add, setQuantity, totalItems } = useCart();
  const { data: products = [], isPending, isError } = useQuery({ queryKey: ['products'], queryFn: productService.getAll });
  const productById = new Map(products.map((product) => [product.id, product]));
  const lines = Object.entries(quantities).map(([id, quantity]) => ({
    id: Number(id), quantity, product: productById.get(Number(id)),
  }));
  const total = lines.reduce((sum, line) => sum + (line.product?.price ?? 0) * line.quantity, 0);
  const unavailable = lines.some((line) => !line.product);

  return (
    <>
      <section className="hero">
        <div className="site-width">
          <div className="hero-copy">
            <h1>Freshly baked.</h1>
            <p>Fresh bread, every day. Pilih roti dan pastry favoritmu, bayar online, lalu pantau pesanan sampai tiba.</p>
            <Link className="hero-action" to="/#menu">Lihat menu</Link>
          </div>
          <img className="hero-photo" src="/images/hero.webp" width={819} height={1024} alt="Roti sourdough yang baru dipanggang sedang dipotong di atas talenan kayu" />
        </div>
      </section>

      <div className="site-width shop-layout">
        <section id="menu" aria-labelledby="menu-title">
          <h2 id="menu-title">Our Menu</h2>
          {isError && <Alert type="error" title="Katalog belum dapat dimuat. Periksa koneksi API dan database." showIcon />}
          {!isPending && !isError && products.length === 0 && <Empty description="Belum ada produk aktif" />}
          <div className="product-grid">
            {isPending && [0, 1, 2].map((key) => <div className="product-card" key={key}><div className="product-photo" /><div className="product-info"><Skeleton active paragraph={{ rows: 1 }} /></div></div>)}
            {products.map((product) => (
              <article key={product.id} className="product-card">
                <ProductImage imageUrl={product.imageUrl} name={product.name} />
                <div className="product-info">
                  <h3>{product.name}</h3>
                  <div className="product-bottom">
                    <span>{formatCurrency(product.price)}</span>
                    {quantities[product.id]
                      ? <QuantityStepper productId={product.id} name={product.name} />
                      : <Button type="primary" icon={<PlusOutlined />} onClick={() => add(product.id)} aria-label={`Tambah ${product.name} ke keranjang`}>Tambah</Button>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <aside className="cart-panel" id="cart" aria-labelledby="cart-title">
          <h2 id="cart-title">Keranjang</h2>
          {lines.length === 0 ? <div className="cart-empty"><ShoppingCartOutlined /><p>Keranjang masih kosong.<br />Tambahkan roti dari menu.</p></div> : isPending ? <Skeleton active /> : <>
            <div className="cart-lines">
              {lines.map(({ id, quantity, product }) => (
                <div className="cart-line" key={id}>
                  <ProductImage imageUrl={product?.imageUrl} name={product?.name ?? 'Produk tidak tersedia'} />
                  <div>
                    <strong>{product?.name ?? 'Produk tidak tersedia'}</strong>
                    <small>{product ? formatCurrency(product.price * quantity) : 'Hapus untuk melanjutkan'}</small>
                    {product && <QuantityStepper productId={id} name={`${product.name} di keranjang`} />}
                  </div>
                  <Button type="text" icon={<DeleteOutlined />} onClick={() => setQuantity(id, 0)} aria-label={`Hapus ${product?.name ?? 'produk'} dari keranjang`} />
                </div>
              ))}
            </div>
            <div className="summary-total"><span>Total ({totalItems} item)</span><strong>{formatCurrency(total)}</strong></div>
            <Button type="primary" size="large" block disabled={unavailable || isError} onClick={() => navigate('/checkout')}>Lanjut checkout</Button>
          </>}
        </aside>
      </div>
      {totalItems > 0 && !isPending && <Link className="cart-bar" to="/#cart"><span>{totalItems} item · {formatCurrency(total)}</span><strong>Lihat keranjang</strong></Link>}
    </>
  );
}
