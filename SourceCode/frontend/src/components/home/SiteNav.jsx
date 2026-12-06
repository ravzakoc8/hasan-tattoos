/* =====================================================================
   ANA SAYFANIN ÜST MENÜSÜ (Figma: Frame 1 / Frame 19)
   - Zil ve profil ikonu sadece giriş yapınca görünür.
   - Misafir/müşteri "Book now" görür, admin "Panel" görür.
   - Book now: giriş yoksa giriş ekranına, varsa sipariş sayfasına götürür.
   - Bölüm bağlantıları (#work gibi) sayfayı yumuşakça kaydırır.
   - Telefonda bağlantılar ☰ butonuyla açılan yan çekmecede (Drawer).
   ===================================================================== */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Drawer, IconButton, List, ListItemButton, ListItemText } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import NotificationBell from "../NotificationBell.jsx";
import ProfileMenu from "../ProfileMenu.jsx";
import LanguageSwitch from "../LanguageSwitch.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useLanguage } from "../../i18n/LanguageContext.jsx";

export const SECTIONS = [["home", "nav.home"], ["work", "nav.work"], ["design", "nav.design"], ["contact", "nav.contact"], ["about", "nav.about"]];

export default function SiteNav() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [drawer, setDrawer] = useState(false);

  // Book now: giriş yoksa önce login, giriş yaptıktan sonra /order'a dönülür
  const bookNow = () => navigate(user ? "/order" : "/login?next=/order");
  const isAdmin = user?.role === "admin";

  return (
    <nav className="site-nav">
      {/* Sol: zil (sadece giriş yapınca) */}
      <Box>{user && <NotificationBell size={32} />}</Box>

      {/* Sağ: bağlantılar + dil + Book now/Panel + profil */}
      <Box sx={{ display: "flex", alignItems: "center", gap: "calc(2 * var(--u))" }}>
        <div className="links">
          {SECTIONS.map(([id, key]) => <a key={id} href={`#${id}`}>{t(key)}</a>)}
          <LanguageSwitch fontSize="calc(2.2 * var(--u))" />
        </div>
        <button type="button" className="book-now" onClick={isAdmin ? () => navigate("/admin/orders") : bookNow}>
          {isAdmin ? t("nav.panel") : t("nav.book")}
        </button>
        {user && <ProfileMenu size={40} />}
        {/* Telefon menüsü butonu: sadece küçük ekranda görünür (lg: none) */}
        <IconButton aria-label="Menu" onClick={() => setDrawer(true)} sx={{ display: { xs: "inline-flex", lg: "none" }, color: "#fff" }}>
          <MenuIcon fontSize="large" />
        </IconButton>
      </Box>

      <Drawer anchor="right" open={drawer} onClose={() => setDrawer(false)}
        slotProps={{ paper: { sx: { width: 260, borderRadius: 0, bgcolor: "#351019", p: 2 } } }}>
        <List>
          {SECTIONS.map(([id, key]) => (
            <ListItemButton key={id} component="a" href={`#${id}`} onClick={() => setDrawer(false)} sx={{ borderRadius: 999 }}>
              <ListItemText primary={t(key)} slotProps={{ primary: { sx: { fontSize: 20, fontWeight: 700 } } }} />
            </ListItemButton>
          ))}
        </List>
        <Box sx={{ px: 2 }}><LanguageSwitch fontSize={18} /></Box>
      </Drawer>
    </nav>
  );
}
