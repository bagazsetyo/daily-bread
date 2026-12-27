import { BrowserRouter, Route, Routes } from 'react-router-dom';
import CartProvider from './features/cart/CartProvider';
import SiteLayout from './shared/components/SiteLayout';
import ShopPage from './features/shop/ShopPage';
import CheckoutPage from './features/orders/CheckoutPage';
import PaymentPage from './features/orders/PaymentPage';
import OrderPage from './features/orders/OrderPage';
import AdminLoginPage from './features/admin/AdminLoginPage';
import AdminPage from './features/admin/AdminPage';
import DashboardPage from './features/admin/DashboardPage';
import ProductsPage from './features/admin/ProductsPage';
import ProductFormPage from './features/admin/ProductFormPage';
import OrdersPage from './features/admin/OrdersPage';
import ImportsPage from './features/admin/ImportsPage';
import AdminAuthLayout from './shared/layouts/AdminAuthLayout';
import ScrollManager from './shared/components/ScrollManager';

export default function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <ScrollManager />
        <Routes>
          <Route element={<SiteLayout />}>
            <Route path="/" element={<ShopPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/payment/:id" element={<PaymentPage />} />
            <Route path="/orders/:id" element={<OrderPage />} />
          </Route>
          <Route element={<AdminAuthLayout />}><Route path="/admin/login" element={<AdminLoginPage />} /></Route>
          <Route path="/admin" element={<AdminPage />}>
            <Route index element={<DashboardPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="products/new" element={<ProductFormPage />} />
            <Route path="products/:id" element={<ProductFormPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="imports" element={<ImportsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}
