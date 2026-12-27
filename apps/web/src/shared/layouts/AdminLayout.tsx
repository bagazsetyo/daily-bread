import type { ReactNode } from 'react';
import {
  AppstoreOutlined, CarOutlined, CheckCircleOutlined, ClockCircleOutlined, CloseCircleOutlined, DashboardOutlined, EyeInvisibleOutlined,
  EyeOutlined, FireOutlined, LogoutOutlined, ShopOutlined, ShoppingOutlined, SyncOutlined, UnorderedListOutlined,
} from '@ant-design/icons';
import { Link, useLocation } from 'react-router-dom';

interface Props { username: string; onLogout: () => void; children: ReactNode }
interface NavItem { label: string; path: string; icon: ReactNode }

const groups: { label: string; shortLabel?: string; path: string; icon: ReactNode; items: NavItem[] }[] = [
  { label: 'Dashboard', path: '/admin', icon: <DashboardOutlined />, items: [
    { label: 'Ringkasan', path: '/admin', icon: <DashboardOutlined /> },
  ] },
  { label: 'Produk', path: '/admin/products', icon: <AppstoreOutlined />, items: [
    { label: 'Semua produk', path: '/admin/products', icon: <UnorderedListOutlined /> },
    { label: 'Tampil di katalog', path: '/admin/products?status=active', icon: <EyeOutlined /> },
    { label: 'Nonaktif', path: '/admin/products?status=inactive', icon: <EyeInvisibleOutlined /> },
  ] },
  { label: 'Pesanan', path: '/admin/orders', icon: <ShoppingOutlined />, items: [
    { label: 'Semua pesanan', path: '/admin/orders', icon: <UnorderedListOutlined /> },
    { label: 'Menunggu pembayaran', path: '/admin/orders?status=unpaid', icon: <ClockCircleOutlined /> },
    { label: 'Perlu diproses', path: '/admin/orders?status=process', icon: <FireOutlined /> },
    { label: 'Dalam pengiriman', path: '/admin/orders?status=delivery', icon: <CarOutlined /> },
    { label: 'Selesai', path: '/admin/orders?status=done', icon: <CheckCircleOutlined /> },
  ] },
  { label: 'Sinkronisasi', shortLabel: 'Sinkron', path: '/admin/imports', icon: <SyncOutlined />, items: [
    { label: 'Semua riwayat', path: '/admin/imports', icon: <UnorderedListOutlined /> },
    { label: 'Berhasil', path: '/admin/imports?status=success', icon: <CheckCircleOutlined /> },
    { label: 'Gagal', path: '/admin/imports?status=failed', icon: <CloseCircleOutlined /> },
  ] },
];

export default function AdminLayout({ username, onLogout, children }: Props) {
  const { pathname, search } = useLocation();
  const group = groups.slice(1).find((item) => pathname.startsWith(item.path)) ?? groups[0];
  const status = new URLSearchParams(search).get('status');
  const currentPath = status ? `${pathname}?status=${status}` : pathname;

  return <div className="admin-shell">
    <nav className="admin-rail" aria-label="Menu utama">
      <Link className="admin-brand" to="/admin" aria-label="Daily Bread admin">D</Link>
      {groups.map((item) => <Link key={item.path} to={item.path} className={`rail-item ${item === group ? 'active' : ''}`} aria-current={item === group ? 'true' : undefined}>
        {item.icon}<span>{item.shortLabel ?? item.label}</span>
      </Link>)}
      <div className="rail-bottom">
        <Link className="rail-item" to="/"><ShopOutlined /><span>Toko</span></Link>
        <button className="rail-item" type="button" onClick={onLogout}><LogoutOutlined /><span>Keluar</span></button>
      </div>
    </nav>
    <aside className="admin-secondary" aria-label={`Menu ${group.label}`}>
      <p className="secondary-title">{group.label}</p>
      <nav className="secondary-links" aria-label="Halaman">
        {group.items.map((item) => <Link key={item.path} to={item.path} className={`secondary-link ${item.path === currentPath ? 'active' : ''}`} aria-current={item.path === currentPath ? 'page' : undefined}>
          {item.icon}<span>{item.label}</span>
        </Link>)}
      </nav>
    </aside>
    <div className="admin-main">
      <header className="admin-topbar"><strong>Daily Bread</strong><span className="admin-user"><i aria-hidden="true">{username.slice(0, 1).toUpperCase()}</i>{username}</span></header>
      <main className="admin-content">{children}</main>
    </div>
  </div>;
}
