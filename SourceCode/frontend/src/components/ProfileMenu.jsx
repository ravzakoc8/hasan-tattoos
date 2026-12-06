/* Profil ikonu ve açılır menüsü
   Müşteri: Siparişlerim + Çıkış yap   |   Admin: Panel + Çıkış yap */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { IconButton, Menu, MenuItem, Typography } from "@mui/material";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import { useAuth } from "../context/AuthContext.jsx";
import { useLanguage } from "../i18n/LanguageContext.jsx";

export default function ProfileMenu({ size = 40 }) {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState(null);

  const go = (to) => { setAnchor(null); navigate(to); };

  return (
    <>
      <IconButton aria-label="Account" onClick={(e) => setAnchor(e.currentTarget)}
        sx={{ width: size, height: size, border: "1px solid rgba(255,255,255,.6)", color: "#fff" }}>
        <PersonOutlineIcon />
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }} transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { sx: { minWidth: 220 } } }}>
        <Typography sx={{ px: 2, py: 1, color: "text.secondary", fontSize: 15 }}>{user?.username}</Typography>
        {user?.role === "admin"
          ? <MenuItem onClick={() => go("/admin/orders")}>{t("nav.panel")}</MenuItem>
          : <MenuItem onClick={() => go("/my-orders")}>{t("profile.orders")}</MenuItem>}
        <MenuItem onClick={() => { setAnchor(null); logout(); navigate("/"); }}>{t("profile.logout")}</MenuItem>
      </Menu>
    </>
  );
}
