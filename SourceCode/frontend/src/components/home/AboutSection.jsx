/* 5) ABOUT + GET IN TOUCH — Figma: Frame 16 / Frame 18
   Admin: kalem ikonuyla yazıları ve iletişim bilgilerini, fotoğrafın
   üstündeki kamera ikonuyla sanatçı fotoğrafını değiştirir. */
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import PhotoCameraOutlinedIcon from "@mui/icons-material/PhotoCameraOutlined";
import { IconButton } from "@mui/material";
import EditButton from "./EditDialog.jsx";
import useSiteText from "./useSiteText.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useLanguage } from "../../i18n/LanguageContext.jsx";
import { useData } from "../../context/DataContext.jsx";
import { shrinkImage } from "../../utils/helpers.js";

export default function AboutSection() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { text } = useSiteText();
  const { content, setContent } = useData();

  // Sanatçı fotoğrafı: admin yeni fotoğraf yüklediyse o, yoksa Figma'daki fotoğraf.
  // Her dilde aynı olduğu için "all" altında saklanıyor.
  const photo = content.all?.["about.photo"] || "/img/artist.jpg";

  async function changePhoto(e) {
    const file = e.target.files[0];
    if (file) setContent("all", "about.photo", await shrinkImage(file));
    e.target.value = "";
  }

  return (
    <section id="about" className="about-section">
      <div className="about-inner">
        <div className="about-text">
          <h2 className="script about-title">{t("about.title1")}<br />{t("about.title2")}</h2>
          <p>{text("about.text")}</p>
        </div>
        {/* Admin: fotoğrafın üstündeki kamera butonuyla fotoğrafı değiştirir */}
        <div style={{ position: "relative", alignSelf: "flex-start" }}>
          <img className="artist-photo" src={photo} alt="Hasan Şahin" />
          {user?.role === "admin" && (
            <IconButton component="label" aria-label={t("about.changePhoto")} title={t("about.changePhoto")}
              sx={{ position: "absolute", right: 8, bottom: 8, bgcolor: "#fff", color: "#0a0a0a", "&:hover": { bgcolor: "#eee" } }}>
              <PhotoCameraOutlinedIcon />
              <input type="file" accept="image/*" hidden onChange={changePhoto} />
            </IconButton>
          )}
        </div>
      </div>

      <div className="touch-title"><span className="line" /><span className="script">{t("about.touch")}</span><span className="line" /></div>

      {/* İletişim şeridi: isim | telefon | e-posta | konum */}
      <div className="contact-bar">
        <div><PersonOutlineIcon /><span>{text("contact.name")}</span></div>
        <div><PhoneOutlinedIcon /><span>{text("contact.phone")}</span></div>
        {/* E-posta yazılıysa tıklanabilir: tıklayınca e-posta programı açılır */}
        <div>
          <MailOutlineIcon />
          {text("contact.email")
            ? <a href={`mailto:${text("contact.email")}`} style={{ color: "inherit" }}>{text("contact.email")}</a>
            : <span />}
        </div>
        <div><LocationOnOutlinedIcon /><span>{text("contact.location")}</span></div>
      </div>

      <p className="script footer-line">{t("about.footer")}</p>

      {user?.role === "admin" && (
        <EditButton fields={["about.text", "contact.name", "contact.phone", "contact.email", "contact.location"]} />
      )}
    </section>
  );
}
