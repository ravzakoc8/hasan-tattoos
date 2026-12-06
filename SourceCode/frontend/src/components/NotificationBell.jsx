/* =====================================================================
   BİLDİRİM ZİLİ
   Sadece giriş yapan kişiye gösterilir (bunu çağıran bileşen kontrol eder).
   Bildirimler ayrı bir yerde saklanmıyor; siparişlerin ve mesajların
   o anki durumundan üretiliyor:
     Müşteri → fiyat geldi, randevu verildi, dövmeci sorunu cevapladı
     Admin   → yeni sipariş, fiyat kabul edildi, yeni soru/mesaj
   ===================================================================== */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Badge, Box, IconButton, Menu, MenuItem, Typography } from "@mui/material";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import { useAuth } from "../context/AuthContext.jsx";
import { useData } from "../context/DataContext.jsx";
import { useLanguage } from "../i18n/LanguageContext.jsx";
import { colors } from "../theme.js";

export default function NotificationBell({ size = 28 }) {
  const { user } = useAuth();
  const { orders, ordersOf, threads } = useData();
  const { t, formatDate } = useLanguage();
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState(null);   // menünün açıldığı buton (null = kapalı)

  // Bildirim listesini üret
  const items = [];
  if (user?.role === "admin") {
    orders.forEach((o) => {
      if (o.status === "waiting") items.push({ text: t("notif.newOrder", { name: o.customer, design: o.design }), sub: t("notif.newOrderSub"), to: "/admin/orders?tab=incoming" });
      if (o.status === "whatsapp") items.push({ text: t("notif.accepted", { name: o.customer }), sub: t("notif.acceptedSub"), to: "/admin/orders?tab=whatsapp" });
    });
    threads.filter((th) => th.unreadAdmin).forEach((th) =>
      items.push({ text: t("notif.question", { name: th.customerName }), sub: t("notif.questionSub"), to: "/admin/messages" }));
  } else if (user) {
    ordersOf(user.email).forEach((o) => {
      if (o.status === "price_sent") items.push({ text: t("notif.price", { design: o.design }), sub: t("notif.priceSub"), to: "/my-orders" });
      if (o.status === "booked" && o.appt) items.push({ text: t("notif.booked", { date: formatDate(o.appt.date), time: o.appt.time }), sub: t("notif.bookedSub"), to: "/my-orders" });
    });
    const mine = threads.find((th) => th.id === user.email);
    if (mine?.unreadCustomer) items.push({ text: t("notif.answer"), sub: t("notif.answerSub"), to: "/#contact" });
  }

  return (
    <>
      <IconButton aria-label="Notifications" onClick={(e) => setAnchor(e.currentTarget)} sx={{ color: "#fff" }}>
        <Badge badgeContent={items.length} sx={{ "& .MuiBadge-badge": { bgcolor: colors.red, color: "#fff" } }}>
          <NotificationsNoneIcon sx={{ fontSize: size }} />
        </Badge>
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)} slotProps={{ paper: { sx: { width: 330, p: 0.5 } } }}>
        {items.length === 0 && <MenuItem disabled>{t("notif.none")}</MenuItem>}
        {items.map((item, i) => (
          <MenuItem key={i} onClick={() => { setAnchor(null); navigate(item.to); }}
            sx={{ borderRadius: 3, whiteSpace: "normal", alignItems: "flex-start", gap: 1.2, bgcolor: i === 0 ? colors.bubbleIn : "transparent" }}>
            <Box sx={{ width: 9, height: 9, mt: 1, flex: "none", borderRadius: "50%", bgcolor: colors.red }} />
            <Box>
              <Typography sx={{ fontSize: 17 }}>{item.text}</Typography>
              <Typography sx={{ fontSize: 14, color: "text.secondary" }}>{item.sub}</Typography>
            </Box>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
