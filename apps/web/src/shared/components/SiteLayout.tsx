import { ShoppingCartOutlined } from '@ant-design/icons';
import { Badge } from 'antd';
import { Link, Outlet } from 'react-router-dom';
import { useCart } from '../../features/cart/useCart';

export default function SiteLayout() {
  const { totalItems } = useCart();
  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="site-width">
          <Link className="brand" to="/">Daily Bread<span>.</span></Link>
          <nav className="site-nav" aria-label="Navigasi toko">
            <Link to="/#menu">Menu</Link>
            <Link className="cart-link" to="/#cart" aria-label={`Keranjang, ${totalItems} item`}>
              <Badge count={totalItems} size="small" color="#8b4b2b"><ShoppingCartOutlined /></Badge><span>Keranjang</span>
            </Link>
          </nav>
        </div>
      </header>
      <main><Outlet /></main>
      <footer className="site-footer">
        <div className="site-width">
          <div><span className="brand">Daily Bread<span>.</span></span><p>Fresh bread, every day.</p></div>
          <nav aria-label="Tautan bawah"><Link to="/#menu">Menu</Link><Link to="/#cart">Keranjang</Link><Link to="/admin">Admin</Link></nav>
        </div>
      </footer>
    </div>
  );
}
