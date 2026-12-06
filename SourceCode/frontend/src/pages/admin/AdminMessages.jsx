/* =====================================================================
   ADMİN · MESAJLAR (/admin/messages)
   Hocanın 4. ve 5. maddesi: kullanıcıların (ürünler hakkındaki dahil)
   sorularını görüp cevaplama.
   - Solda konuşmalar; okunmamışlar kırmızı noktalı, cevap bekleyenler işaretli
   - Filtre: Tümü / Ürün soruları (flash tasarım hakkında sorulanlar)
   - Sağda seçili konuşma ve cevap kutusu (sitedeki sohbetle aynı bileşen)
   ===================================================================== */
import { useState } from "react";
import { Box, Chip, Paper, Stack, Typography } from "@mui/material";
import { Conversation } from "../../components/home/ChatSection.jsx";
import { useData } from "../../context/DataContext.jsx";
import { useLanguage } from "../../i18n/LanguageContext.jsx";
import { colors } from "../../theme.js";

export default function AdminMessages() {
  const { threads, sendMessage, markRead } = useData();
  const { t, formatDate } = useLanguage();
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(null);

  // Ürün sorusu: konuşmada en az bir mesaj bir flash tasarıma bağlıysa
  const isProductQ = (th) => th.messages.some((m) => m.flashId);
  const shown = threads.filter((th) => filter === "all" || isProductQ(th));
  const current = shown.find((th) => th.id === selectedId) || shown[0];

  function open(th) {
    setSelectedId(th.id);
    markRead(th.id, "admin");
  }

  return (
    <>
      <Typography variant="h1">{t("msg.title")}</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>{t("msg.sub")}</Typography>

      <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        {[["all", "msg.all"], ["product", "msg.product"]].map(([v, k]) => (
          <Chip key={v} clickable onClick={() => setFilter(v)} label={t(k)}
            variant={filter === v ? "filled" : "outlined"} sx={filter === v ? { bgcolor: "#fff", color: "#0a0a0a" } : {}} />
        ))}
      </Stack>

      {shown.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: "center", color: "text.secondary" }}>{t("msg.none")}</Paper>
      ) : (
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2.75, alignItems: "flex-start" }}>
          {/* Konuşma listesi */}
          <Stack spacing={1.25} sx={{ flex: "1 1 300px" }}>
            {shown.map((th) => {
              const last = th.messages[th.messages.length - 1];
              const waiting = last?.from === "customer";             // son mesaj müşteriden → cevap bekliyor
              const product = [...th.messages].reverse().find((m) => m.flashName)?.flashName;
              return (
                <Box key={th.id} component="button" type="button" onClick={() => open(th)}
                  sx={{ textAlign: "left", font: "inherit", color: "#fff", cursor: "pointer", borderRadius: 4.5, p: 2, display: "flex", gap: 1.5, alignItems: "center",
                    bgcolor: th.id === current?.id ? colors.wine : "#240a10", border: `1px solid ${th.id === current?.id ? colors.pink : colors.wine}` }}>
                  <Box sx={{ width: 40, height: 40, borderRadius: "50%", bgcolor: colors.red, display: "flex", alignItems: "center", justifyContent: "center", flex: "none", fontSize: 22 }}>
                    {th.customerName.charAt(0)}
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
                      <b>{th.customerName}</b>
                      <Typography variant="body2" color="text.secondary">{formatDate(last?.at)}</Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary" noWrap>{last?.text}</Typography>
                    <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
                      {product && <Chip size="small" label={t("chat.about", { name: product })} sx={{ bgcolor: colors.bubbleIn }} />}
                      {waiting && <Chip size="small" label={t("msg.waiting")} sx={{ bgcolor: "#4a3a20", color: "#f3d9a6" }} />}
                    </Stack>
                  </Box>
                  {th.unreadAdmin && <Box sx={{ width: 12, height: 12, borderRadius: "50%", bgcolor: colors.red, flex: "none" }} aria-label="unread" />}
                </Box>
              );
            })}
          </Stack>

          {/* Seçili konuşma — sitedeki sohbet kutusunun aynısı (Conversation bileşeni) */}
          {current && (
            <Box sx={{ flex: "2 1 460px", "& .chat-box.conversation": { width: "100%", height: 520, borderRadius: "22px" }, "& .chat-head, & .messages, & .chat-input input": { fontSize: 18 } , "& .chat-input input": { height: 46 } }}>
              <Conversation thread={current} me="admin"
                header={<><span className="avatar-letter" style={{ width: 34, height: 34, fontSize: 20 }}>{current.customerName.charAt(0)}</span>{current.customerName}</>}
                onSend={(text) => sendMessage({ customerEmail: current.customerEmail, customerName: current.customerName, from: "admin", text })} />
            </Box>
          )}
        </Box>
      )}
    </>
  );
}
