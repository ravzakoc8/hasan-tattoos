/* Sipariş durumunu renkli bir etiketle gösterir.
   audience="customer" → müşteriye göre yazı ("Fiyat geldi")
   audience="admin"    → admin'e göre yazı ("Fiyat gönderildi") */
import { Chip } from "@mui/material";
import { useLanguage } from "../i18n/LanguageContext.jsx";
import { STATUS_COLORS } from "../utils/helpers.js";

export default function StatusChip({ status, audience = "customer" }) {
  const { t } = useLanguage();
  const c = STATUS_COLORS[status] || STATUS_COLORS.cancelled;
  return (
    <Chip
      size="small"
      label={t(`status.${audience}.${status}`)}
      sx={{ bgcolor: c.bg, color: c.fg, borderRadius: 999 }}
    />
  );
}
