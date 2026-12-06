/* =====================================================================
   ADMİN PANELİ İSKELETİ
   Solda sabit menü, sağda seçili sekmenin içeriği (<Outlet />).
   Hocanın istediği sekmeler:
     Flash Stok → ürün ekleme + stok adedi değiştirme
     Mesajlar   → kullanıcı mesajlarına (ürün soruları dahil) cevap
   Ek olarak: Siparişler ve Takvim.
   ===================================================================== */
import { NavLink, Outlet, Link as RouterLink, useNavigate } from "react-router-dom";
import { Box, Button, Divider, Typography } from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { useAuth } from "../../context/AuthContext.jsx";
import { useData } from "../../context/DataContext.jsx";
import { useLanguage } from "../../i18n/LanguageContext.jsx";
import LanguageSwitch from "../LanguageSwitch.jsx";
import { colors } from "../../theme.js";

export default function AdminLayout() {
  const { logout } = useAuth();
  const { orders, threads } = useData();
  const { t } = useLanguage();
  const navigate = useNavigate();

  // Menüdeki sayaçlar
  const waiting = orders.filter((o) => o.status === "waiting" || o.status === "whatsapp").length;
  const unread = threads.filter((th) => th.unreadAdmin).length;

  const items = [
    ["orders", "admin.orders", waiting],
    ["calendar", "admin.calendar", 0],
    ["flash", "admin.flash", 0],
    ["messages", "admin.messages", unread]
  ];

  // NavLink: o an açık olan sekmenin bağlantısı "active" sınıfı alır → beyaz arka plan
  const linkSx = {
    display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 46, px: 1.75, borderRadius: 999,
    color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: 18,
    "&:hover": { bgcolor: "rgba(255,255,255,.08)" },
    "&.active": { bgcolor: "#fff", color: "#0a0a0a" }
  };

  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", minHeight: "100vh" }}>
      <Box component="nav" aria-label="Admin"
        sx={{ flex: "1 1 220px", maxWidth: { md: 260 }, bgcolor: colors.wine, p: { xs: 1.5, md: 3.5 }, px: { md: 2 }, display: "flex", flexDirection: { xs: "row", md: "column" }, flexWrap: "wrap", gap: 0.75 }}>
        <Typography component={RouterLink} to="/" variant="h2" sx={{ color: "#fff", textDecoration: "none", px: 1.25, pb: { md: 2 }, width: { xs: "100%", md: "auto" }, fontSize: 44 }}>
          Studio Admin
        </Typography>
        {items.map(([path, key, count]) => (
          <Box key={path} component={NavLink} to={`/admin/${path}`} sx={linkSx}>
            <span>{t(key)}</span>
            {count > 0 && <Box component="span" sx={{ bgcolor: colors.red, color: "#fff", fontSize: 13, px: 1.1, borderRadius: 999 }}>{count}</Box>}
          </Box>
        ))}
        <Divider sx={{ my: 1.5, mx: 1.25, display: { xs: "none", md: "block" } }} />
        <Box component={RouterLink} to="/" sx={linkSx}><span>{t("admin.site")}</span><OpenInNewIcon fontSize="small" /></Box>
        <Button color="inherit" onClick={() => { logout(); navigate("/"); }} sx={{ justifyContent: "flex-start", px: 1.75, fontSize: 18 }}>{t("admin.logout")}</Button>
        <Box sx={{ px: 1.75, py: 1 }}><LanguageSwitch /></Box>
      </Box>

      <Box component="main" sx={{ flex: "999 1 640px", minWidth: 0, p: { xs: 2, md: "32px 36px 56px" } }}>
        <Outlet />
      </Box>
    </Box>
  );
}
