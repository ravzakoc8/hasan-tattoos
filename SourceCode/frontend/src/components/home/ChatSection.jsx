/* =====================================================================
   4) CONVERSATION — Figma: Frame 8 (müşteri) / Frame 9 (admin)
   Müşteri/misafir: solda başlık + açıklama, sağda dövmeciyle sohbeti.
   Admin: solda mesaj listesi (kim yazdı), sağda seçili kişiyle sohbet.
   Ürün sorularında balonun üstünde "Konu: Crescent Moon" yazar.
   Giriş yapmamış biri mesaj göndermek isterse giriş ekranına gider.
   Not: Mesajlar anlık düşmez; backend adımında birkaç saniyede bir
   kontrol edilecek (kararlaştırdığımız gibi basit tutuyoruz).
   ===================================================================== */
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { IconButton } from "@mui/material";
import SendIcon from "@mui/icons-material/SendOutlined";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import { useAuth } from "../../context/AuthContext.jsx";
import { useData } from "../../context/DataContext.jsx";
import { useLanguage } from "../../i18n/LanguageContext.jsx";

// Mesaj balonları + yazma kutusu (müşteri ve admin aynı bileşeni kullanır)
export function Conversation({ thread, me, header, onSend }) {
  const { t } = useLanguage();
  const [draft, setDraft] = useState("");
  const listRef = useRef(null);

  // Yeni mesaj gelince en alta kaydır
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [thread?.messages.length]);

  function submit(e) {
    e.preventDefault();                  // formun sayfayı yenilemesini engelle
    if (!draft.trim()) return;
    onSend(draft.trim());
    setDraft("");
  }

  return (
    <div className="chat-box conversation">
      <div className="chat-head">{header}</div>
      <div className="messages" ref={listRef}>
        {!thread?.messages.length && <span className="empty">{t("chat.empty")}</span>}
        {thread?.messages.map((m, i) => (
          // Benim mesajım sağda (out), karşı tarafınki solda (in)
          <div key={i} className={`bubble ${m.from === me ? "out" : "in"}`}>
            {m.flashName && <span className="about">{t("chat.about", { name: m.flashName })}</span>}
            {m.text}
          </div>
        ))}
      </div>
      <form className="chat-input" onSubmit={submit}>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t("chat.placeholder")} aria-label={t("chat.placeholder")} />
        <IconButton type="submit" aria-label="Send" sx={{ color: "#fff" }}><SendIcon /></IconButton>
      </form>
    </div>
  );
}

export default function ChatSection() {
  const { user } = useAuth();
  const { threads, sendMessage, markRead } = useData();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const isAdmin = user?.role === "admin";
  const [selectedId, setSelectedId] = useState(null);

  // ---------- ADMIN görünümü ----------
  if (isAdmin) {
    const current = threads.find((th) => th.id === selectedId) || threads[0];
    return (
      <section id="contact" className="chat-section">
        <div className="chat-bg" aria-hidden="true" />
        <div className="chat-layout admin">
          <div className="chat-box inbox">
            <div className="chat-head"><MailOutlineIcon /> {t("chat.messages")}</div>
            <ul className="inbox-list">
              {threads.map((th) => (
                <li key={th.id}>
                  <button type="button" className={`inbox-row ${current?.id === th.id ? "active" : ""}`}
                    onClick={() => { setSelectedId(th.id); markRead(th.id, "admin"); }}>
                    <span className="avatar-letter">{th.customerName.charAt(0)}</span>
                    <span className="inbox-text">
                      <span className="inbox-name">{th.customerName}</span>
                      <small>{th.messages[th.messages.length - 1]?.text}</small>
                    </span>
                    {th.unreadAdmin && <span className="unread-dot" aria-label="unread" />}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          {current && (
            <Conversation thread={current} me="admin"
              header={<><span className="avatar-letter">{current.customerName.charAt(0)}</span>{current.customerName}</>}
              onSend={(text) => sendMessage({ customerEmail: current.customerEmail, customerName: current.customerName, from: "admin", text })} />
          )}
        </div>
      </section>
    );
  }

  // ---------- MÜŞTERİ / MİSAFİR görünümü ----------
  const mine = user ? threads.find((th) => th.id === user.email) : null;

  function send(text) {
    if (!user) { navigate(`/login?next=${encodeURIComponent("/#contact")}`); return; }
    sendMessage({ customerEmail: user.email, customerName: user.username, from: "customer", text });
  }

  return (
    <section id="contact" className="chat-section" onMouseEnter={() => mine?.unreadCustomer && markRead(mine.id, "customer")}>
      <div className="chat-bg" aria-hidden="true" />
      <div className="chat-layout">
        <div className="chat-intro">
          <h2 className="script chat-title">{t("chat.title1")}<br />{t("chat.title2")}</h2>
          <p className="chat-text">{t("chat.text")}</p>
        </div>
        <Conversation thread={mine} me="customer" onSend={send}
          header={<><img className="avatar" src="/img/avatar.jpg" alt="" />hasan.tattoos</>} />
      </div>
    </section>
  );
}
