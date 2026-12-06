/* Seçili siparişin bilgileri: müşteri, telefon (WhatsApp'ı aç), görsel, boyut, bölge, stil, tarih, not.
   Siparişler sayfasının iki sekmesi de (Gelenler, WhatsApp'ta) bunu kullanıyor. */
import { Box, Button, Typography } from "@mui/material";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import { useData } from "../../context/DataContext.jsx";
import { useLanguage } from "../../i18n/LanguageContext.jsx";
import { whatsappLink } from "../../utils/helpers.js";

export default function OrderDetail({ order }) {
  const { getFlash } = useData();
  const { t, formatDate } = useLanguage();
  const img = order.flashId ? getFlash(order.flashId)?.img : order.refImage;

  const rows = [
    ["order.size", t("size." + order.size)],
    ["order.placement", t("placement." + order.placement)],
    ["order.style", t("style." + order.style)],
    ["order.date", formatDate(order.date)]
  ];

  return (
    <>
      <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 1.5, mb: 2 }}>
        <Box>
          <Typography color="text.secondary">#{order.id} · {t("type." + order.type)}</Typography>
          <Typography sx={{ fontSize: 28, fontWeight: 700 }}>{order.design}</Typography>
          <Typography color="text.secondary">{order.customer} · {order.phone}</Typography>
        </Box>
        <Button variant="outlined" color="success" startIcon={<WhatsAppIcon />} href={whatsappLink(order.phone)} target="_blank" rel="noopener">
          {t("admin.openWa")}
        </Button>
      </Box>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2.5 }}>
        {img && <img src={img} alt={t("admin.reference")} style={{ width: 150, height: 150, objectFit: "cover", borderRadius: 16, background: "#f1e8e2" }}
          onError={(e) => (e.currentTarget.style.visibility = "hidden")} />}
        <Box component="dl" sx={{ flex: 1, m: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: "12px 20px" }}>
          {rows.map(([k, v]) => (
            <div key={k}><Typography component="dt" color="text.secondary" variant="body2">{t(k)}</Typography><Typography component="dd" sx={{ m: 0 }}>{v}</Typography></div>
          ))}
          <Box sx={{ gridColumn: "1 / -1" }}>
            <Typography component="dt" color="text.secondary" variant="body2">{t("admin.customerNote")}</Typography>
            <Typography component="dd" sx={{ m: 0 }}>{[order.idea, order.notes].filter(Boolean).join(" — ") || "—"}</Typography>
          </Box>
        </Box>
      </Box>
    </>
  );
}
