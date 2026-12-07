# Aasan Bill Register — muft setup (GitHub Pages + Firebase)

App ka pata: **https://aggarwalvaluemart.github.io/bill-register/**

Website GitHub par muft chalti hai. Bill aur grahak ka data Firebase ke **muft (Spark) plan** mein rehta hai. Usme card dene ki zaroorat nahi, aur ek dukaan ke liye kaafi hai. Saare steps **phone se** ho jaate hain, lagbhag 20–30 minute.

## Step 1 — Firebase project banayein (muft)

1. Phone ke Chrome mein **https://console.firebase.google.com** kholein. Dukaan ke Gmail se login karein. Desktop site chalu karna aasaan rahega: ⋮ → Desktop site.
2. **Create a project** → naam, jaise `aggarwal-bill-register` → Google Analytics **band** → Create.
3. Project khulne par **</> (Web)** icon → naam `Bill Register` → **Register app**. Hosting wala tick **mat** lagayein.
4. Jo code dikhega usme `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId` hain. Isse khula rakhein.

## Step 2 — config.js bharein (GitHub par)

1. **https://github.com/AggarwalValueMart/AggarwalValueMart.github.io/blob/main/bill-register/config.js** kholein.
2. Upar ✏️ (pencil) dabayein.
3. `ownerEmail` mein **malik ka Gmail** likhein.
4. Firebase wale code se har value copy karke `""` ke beech paste karein.
5. **Commit changes** dabayein. Website 1–2 minute mein update ho jaati hai.

## Step 3 — Google login chalu karein

1. Firebase console → **Build → Authentication → Get started**.
2. **Sign-in method → Google → Enable** → support email chunein → **Save**.
3. **Settings → Authorized domains → Add domain** → `aggarwalvaluemart.github.io` → Add. Yeh zaroori hai, warna login nahi hoga.

## Step 4 — Database aur suraksha niyam

1. **Build → Firestore Database → Create database** → location **asia-south1 (Mumbai)** → **Production mode** → Create.
2. Upar **Rules** tab kholein. Jo likha hai, sab mita dein.
3. GitHub par `bill-register/firestore.rules` kholein, poora text copy karke yahan paste karein.
4. Usme malik ka login code (Authentication → Users → User UID) pehle se bhara hai → **Publish**.

## Step 5 — App kholein

1. **https://aggarwalvaluemart.github.io/bill-register/** kholein → **Google se login karein** (malik ka Gmail).
2. Dukaan ka naam likh kar **Dukaan banayein**.
3. **Staff jodna:** staff app kholkar login kare; use jo **Login code** dikhe, woh malik **⚙️ Settings → Staff** mein paste kare.
4. **Purana data:** claude.ai wale app mein Report → **💾 Poora data backup** → file download. Naye app mein ⚙️ Settings → **📥 Purana data import** → wahi file chunein.
5. **Phone par icon:** Chrome ⋮ → **Install app / Add to Home screen**. Yeh har staff phone par bhi karein.

## Step 6 — Bill ki photo se AI (marzi se, muft seema tak)

1. **https://aistudio.google.com** → **Get API key → Create API key** → copy karein.
2. App ⚙️ Settings → **Gemini API key** mein paste → **Save**.
3. Suraksha: **https://console.cloud.google.com/apis/credentials** → apni key → **Application restrictions → Websites** → `https://aggarwalvaluemart.github.io/*` jodein → **API restrictions → Generative Language API** → Save.

## Dikkat aaye to

| Dikkat | Kya karein |
|---|---|
| "App abhi setup nahi hua hai" | Step 2: `config.js` bharkar commit karein, 2 minute baad dobara kholein |
| Login par "Authorized domains" | Step 3 ka point 3 |
| Dukaan nahi bani | Rules (Step 4) aur `config.js` dono mein malik ka wahi Gmail ho |
| Staff ko "jagah nahi mili" | Malik ⚙️ Settings → Staff mein unka wahi Gmail jodein |
| Badlaav ke baad purana app dikhe | App band karke dobara kholein |
