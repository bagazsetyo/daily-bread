import { Link, Outlet } from 'react-router-dom';

export default function AdminAuthLayout() {
  return <div className="admin-auth">
    <div className="admin-auth-card">
      <img className="admin-auth-photo" src="/images/login.webp" alt="" />
      <div className="admin-auth-form">
        <Link className="brand" to="/">Daily Bread<span>.</span></Link>
        <Outlet />
        <Link className="admin-auth-foot" to="/">← Kembali ke toko</Link>
      </div>
    </div>
  </div>;
}
