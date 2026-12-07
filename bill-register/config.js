/* ===== Sirf yeh file bharni hai (bill-register/SETUP.md ka Step 2) =====
   GitHub par is file ke upar ✏️ (pencil) dabayein, neeche ki values bharein, phir "Commit changes".
   Firebase console → Project settings → "Your apps" → Web app → Config se apiKey, authDomain, projectId ... copy karein. */
window.APP_CONFIG = {
  // Dukaan ke malik ka Gmail — sirf yahi pehli baar dukaan bana sakta hai
  ownerEmail: "avm_user@aggarwalvaluemart.com",
  // Malik ka login code (Firebase → Authentication → Users → User UID)
  ownerUid: "qyv9xzPcY2e6JAUbMLO0gtzW0Hd2",

  firebase: {
    apiKey: "AIzaSyA-FpPFrrVEZD7UUgGARRSjm_TAKGSLejM",
    authDomain: "aggarwal-bill-register-204ec.firebaseapp.com",
    projectId: "aggarwal-bill-register-204ec",
    storageBucket: "aggarwal-bill-register-204ec.firebasestorage.app",
    messagingSenderId: "72326881735",
    appId: "1:72326881735:web:94949a750162bb2c2d39e2"
  },

  // Bill ki photo padhne wala Gemini model (Settings me bhi badal sakte hain)
  geminiModel: "gemini-3.5-flash"
};
