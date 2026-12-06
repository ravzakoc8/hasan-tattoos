/* =====================================================================
   MÜŞTERİ SAYFALARININ ÜST MENÜSÜ (Sipariş Ver, Siparişlerim)
   Ana sayfadaki menünün aynısı ama bordo düz bir şerit hâlinde.
   Bölüm bağlantıları ana sayfaya ve ilgili bölüme götürür (/#work gibi).
   ===================================================================== */
import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Link } from "@mui/material";
import NotificationBell from "./NotificationBell.jsx";
import ProfileMenu from "./ProfileMenu.jsx";
import LanguageSwitch from "./LanguageSwitch.jsx";
import { useLanguage } from "../i18n/LanguageContext.jsx";
import { colors } from "../theme.js";

const SECTIONS = [["home", "nav.home"], ["work", "nav.work"], ["design", "nav.design"], ["contact", "nav.contact"], ["about", "nav.about"]];

export default function CustomerBar() {
  const { t } = useLanguage();
  return (
    <Box component="header" sx={{ bgcolor: colors.wine, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, px: { xs: 2, md: 4 }, py: 1.5, flexWrap: "wrap" }}>
      <NotificationBell />
      <Box component="nav" sx={{ display: "flex", alignItems: "center", gap: { xs: 1.5, md: 3 }, flexWrap: "wrap" }}>
        {/* Telefonda bölüm bağlantıları gizli (xs: none), ana sayfada zaten var */}
        {SECTIONS.map(([id, key]) => (
          <Link key={id} component={RouterLink} to={`/#${id}`} underline="hover" color="inherit" sx={{ fontSize: 18, display: { xs: "none", md: "inline" } }}>
            {t(key)}
          </Link>
        ))}
        <LanguageSwitch />
        <Button component={RouterLink} to="/order" variant="contained" size="small" sx={{ minHeight: 34 }}>{t("nav.book")}</Button>
        <ProfileMenu />
      </Box>
    </Box>
  );
}
