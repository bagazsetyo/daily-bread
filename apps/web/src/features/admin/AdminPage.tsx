import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Spin } from 'antd';
import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import { adminAuthService } from '../../shared/api/admin/auth.service';
import AdminLayout from '../../shared/layouts/AdminLayout';

/** Memeriksa sesi admin lalu menampilkan halaman anak di dalam layout admin. */
export default function AdminPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const session = useQuery({ queryKey: ['admin', 'session'], queryFn: adminAuthService.session, retry: false });

  if (session.isPending) return <div className="state"><Spin size="large" /></div>;
  if (session.isError) return <Navigate to="/admin/login" replace />;

  const logout = async () => {
    await adminAuthService.logout();
    queryClient.removeQueries({ queryKey: ['admin'] });
    navigate('/admin/login');
  };
  return <AdminLayout username={session.data.username} onLogout={() => { void logout(); }}><Outlet /></AdminLayout>;
}
