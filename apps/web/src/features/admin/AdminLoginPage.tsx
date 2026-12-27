import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Form, Input } from 'antd';
import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { adminAuthService } from '../../shared/api/admin/auth.service';
import type { LoginRequest } from '../../shared/types';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const login = useMutation({ mutationFn: (model: LoginRequest) => adminAuthService.login(model), onSuccess: () => {
    void queryClient.invalidateQueries({ queryKey: ['admin'] });
    navigate('/admin');
  } });
  return <>
    <h1>Masuk admin</h1><p>Kelola katalog dan pesanan toko.</p>
      {login.isError && <Alert type="error" title="Username atau password salah." showIcon style={{ marginBottom: 16 }} />}
      <Form layout="vertical" onFinish={(values: { username: string; password: string }) => login.mutate(values)}>
        <Form.Item label="Username" name="username" rules={[{ required: true, message: 'Isi username.' }]}><Input size="large" prefix={<UserOutlined />} autoComplete="username" /></Form.Item>
        <Form.Item label="Password" name="password" rules={[{ required: true, message: 'Isi password.' }]}><Input.Password size="large" prefix={<LockOutlined />} autoComplete="current-password" /></Form.Item>
        <Button type="primary" htmlType="submit" size="large" block loading={login.isPending}>Masuk</Button>
      </Form>
  </>;
}
