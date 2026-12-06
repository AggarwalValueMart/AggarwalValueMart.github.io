/* ===== Sirf yeh file bharni hai (bill-register/SETUP.md ka Step 2) =====
   GitHub par is file ke upar ✏️ (pencil) dabayein, neeche ki values bharein, phir "Commit changes".
   Firebase console → Project settings → "Your apps" → Web app → Config se apiKey, authDomain, projectId ... copy karein. */
window.APP_CONFIG = {
  // Dukaan ke malik ka Gmail — sirf yahi pehli baar dukaan bana sakta hai
  ownerEmail: "YOUR-GMAIL@gmail.com",

  firebase: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: ""
  },

  // Bill ki photo padhne wala Gemini model (Settings me bhi badal sakte hain)
  geminiModel: "gemini-3.5-flash"
};
