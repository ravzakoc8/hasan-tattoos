/* =====================================================================
   ANA SAYFA — tek sayfa, beş bölüm alt alta
   Başka bir sayfadan "/#work" gibi bir adresle gelinirse, sayfa
   açıldıktan sonra o bölüme kaydırıyoruz (useEffect).
   ===================================================================== */
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Hero from "../components/home/Hero.jsx";
import WorkSection from "../components/home/WorkSection.jsx";
import FlashSection from "../components/home/FlashSection.jsx";
import ChatSection from "../components/home/ChatSection.jsx";
import AboutSection from "../components/home/AboutSection.jsx";

export default function Home() {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" });
  }, [hash]);

  return (
    <main className="home">
      <Hero />
      <WorkSection />
      <FlashSection />
      <ChatSection />
      <AboutSection />
    </main>
  );
}
