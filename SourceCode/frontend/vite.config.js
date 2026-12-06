// Vite: React projesini geliştirme sırasında çalıştıran ve teslimde derleyen araç.
// "npm run dev" komutu bu ayarlarla http://localhost:5173 adresinde siteyi açar.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],          // JSX'i (HTML'e benzeyen React yazımını) JavaScript'e çevirir
  server: { port: 5173, open: true }
});
