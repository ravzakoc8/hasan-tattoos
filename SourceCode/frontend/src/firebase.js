/* =====================================================================
   FIREBASE BAĞLANTISI
   ---------------------------------------------------------------------
   Firebase Authentication giriş/kayıt işini yapar: şifreyi kontrol eder
   ve giriş yapan kişiye bir "ID token" verir. Bu token'ı her istekte
   backend'e gönderiyoruz; Spring Boot token'ı Firebase'e doğrulatıp
   kişinin kim olduğunu anlıyor.

   Aşağıdaki bilgiler gizli DEĞİL: Firebase web uygulamaları için bunları
   herkesin görebileceği şekilde tasarlamış. Gizli olan anahtar
   (serviceAccountKey.json) sadece backend'de duruyor.
   ===================================================================== */
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDDz39XWR8jTgP3aGYiJ1SqDJtBvVU3Hok",
  authDomain: "hasan-tattoos.firebaseapp.com",
  projectId: "hasan-tattoos",
  storageBucket: "hasan-tattoos.firebasestorage.app",
  messagingSenderId: "422502865469",
  appId: "1:422502865469:web:6a62a5eacb5c09c945e854"
};

const app = initializeApp(firebaseConfig);

// auth: giriş durumunu tutan nesne. Firebase oturumu tarayıcıda saklar,
// bu yüzden sayfa kapatılıp açılsa da kişi giriş yapmış kalır.
export const auth = getAuth(app);
