import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { App as AntdApp, ConfigProvider } from 'antd';
import idID from 'antd/locale/id_ID';
import App from './App';
import './index.css';
import './admin.css';

const queryClient = new QueryClient();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ConfigProvider
        locale={idID}
        theme={{
          token: {
            colorPrimary: '#8b4b2b',
            colorLink: '#8b4b2b',
            colorLinkHover: '#70391e',
            colorLinkActive: '#70391e',
            colorText: '#342820',
            colorTextSecondary: '#6f5d51',
            colorBorder: '#e2d5c6',
            colorBorderSecondary: '#eadfd2',
            borderRadius: 9,
            fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
          },
        }}
      >
        <AntdApp><App /></AntdApp>
      </ConfigProvider>
    </QueryClientProvider>
  </StrictMode>,
);
