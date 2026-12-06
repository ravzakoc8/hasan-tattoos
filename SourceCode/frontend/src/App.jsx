/* =====================================================================
   SAYFA YÖNLENDİRME (Routes)
   Adres çubuğundaki yola göre hangi sayfanın gösterileceğini belirler.
   Sayfa değişirken tarayıcı yeniden yüklenmez; React sadece içeriği değiştirir.

   ProtectedRoute: giriş isteyen sayfaları korur.
     role="customer" → sadece müşteriler (giriş yoksa /login'e gider)
     role="admin"    → sadece admin
   ===================================================================== */
import { Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Order from "./pages/Order.jsx";
import MyOrders from "./pages/MyOrders.jsx";
import AdminLayout from "./components/admin/AdminLayout.jsx";
import AdminOrders from "./pages/admin/AdminOrders.jsx";
import AdminCalendar from "./pages/admin/AdminCalendar.jsx";
import AdminFlash from "./pages/admin/AdminFlash.jsx";
import AdminMessages from "./pages/admin/AdminMessages.jsx";

export default function App() {
  return (
    <Routes>
      {/* Herkese açık sayfalar */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Müşteri sayfaları */}
      <Route path="/order" element={<ProtectedRoute role="customer"><Order /></ProtectedRoute>} />
      <Route path="/my-orders" element={<ProtectedRoute role="customer"><MyOrders /></ProtectedRoute>} />

      {/* Admin paneli: soldaki menü (AdminLayout) sabit, sağdaki içerik sekmeye göre değişir */}
      <Route path="/admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="orders" replace />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="calendar" element={<AdminCalendar />} />
        <Route path="flash" element={<AdminFlash />} />
        <Route path="messages" element={<AdminMessages />} />
      </Route>

      {/* Bilinmeyen adres → ana sayfa */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
