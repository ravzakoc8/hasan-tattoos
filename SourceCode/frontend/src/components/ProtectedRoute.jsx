/* =====================================================================
   KORUMALI SAYFA
   Giriş yapılmamışsa → /login?next=<gidilmek istenen adres>
   Yanlış rol (müşteri admin sayfasına girmeye çalışırsa) → uygun sayfaya
   Not: Asıl güvenlik backend'de olacak; burası sadece ekranı yönlendirir.
   ===================================================================== */
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ role, children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }
  if (role && user.role !== role) {
    return <Navigate to={user.role === "admin" ? "/admin/orders" : "/"} replace />;
  }
  return children;
}
