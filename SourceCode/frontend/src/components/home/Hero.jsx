/* 1) HERO — Figma: Frame 1 (müşteri) / Frame 19 (admin, kalem ikonuyla) */
import SiteNav from "./SiteNav.jsx";
import EditButton from "./EditDialog.jsx";
import useSiteText from "./useSiteText.js";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Hero() {
  const { user } = useAuth();
  const { text } = useSiteText();

  return (
    <section id="home" className="hero">
      <SiteNav />
      <div className="hero-content">
        <h1 className="script hero-title">{text("hero.title")}</h1>
        <p className="hero-text">{text("hero.text")}</p>
      </div>
      {user?.role === "admin" && <EditButton fields={["hero.title", "hero.text"]} />}
    </section>
  );
}
