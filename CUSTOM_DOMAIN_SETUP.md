# Custom Domain Integration Guide – DrawMagic (Firebase Hosting)

This guide explains how to connect your custom domain—configured here for **`drawmagic.firebase`** (root) and **`www.drawmagic.firebase`** (`www` redirecting to root)—to **DrawMagic** on **Firebase Hosting (Spark ₹0 free plan)** with Firebase-managed HTTPS/SSL certificates.

> **Important Note About `.firebase` Domains vs. Public DNS Domains:**
> - **`.firebase` is not a standard public ICANN top-level domain (TLD)**, so public DNS registrars cannot register `drawmagic.firebase` on the public internet.
> - **Free ₹0 Alternative:** Firebase Hosting automatically provides free `*.web.app` and `*.firebaseapp.com` URLs on the Spark plan (e.g., `https://drawmagic.web.app` if that site ID is available in your Firebase project, or `https://<YOUR_PROJECT_ID>.web.app`).
> - **If using a public custom domain** (such as `drawmagic.com`, `drawmagic.app`, or `drawmagic.in`), simply update `rootDomain` and `wwwDomain` in `src/lib/siteConfig.ts` and follow the exact steps below using that domain.

> **Cost & Plan Notes:**
> - Firebase Hosting with custom domains and automatic SSL certificates is included on the **Spark (free) plan**.
> - Do **not** upgrade to Firebase Blaze unless you intentionally want paid backend services later.
> - Domain registration (when using a public TLD) is billed separately by your domain registrar.

---

## Pre-Flight Hosting Configuration in This Repository

This project is configured in `firebase.json` and `src/context/RouterContext.tsx` for production Firebase Hosting with zero manual `.env` setup required:
- **Public directory:** `dist` (built by `npm run build` via Vite)
- **SPA Rewrite:** All routes rewrite cleanly to `/index.html` so refreshing `/studio`, `/dashboard`, or `/kids-colouring` works directly
- **Canonical Domain Support:** Pre-configured in `src/lib/siteConfig.ts` for `drawmagic.firebase` (and `www.drawmagic.firebase`) with zero environment variables needed
- **HTTPS:** Enforced automatically by Firebase Hosting once SSL provisions
- **Cache-Control Headers:** Immutable caching on hashed `/assets/**` and `/src/assets/**`, and `no-cache` on HTML/JSON files

---

## Windows 11 Deployment & Custom Domain Setup (11 Steps)

### STEP 1: Deploy the Application to Firebase Hosting
Open **PowerShell** in your project folder on Windows 11 and run each command:

```powershell
# 1. Install dependencies (only needed once or after package updates)
npm install

# 2. Build the production React + Vite bundle into the dist/ folder
npm run build

# 3. Install Firebase CLI globally (if not already installed)
npm install -g firebase-tools

# 4. Log in to your Google / Firebase account in the browser
firebase login

# 5. (Optional) Confirm or switch to your target Firebase project ID
firebase use

# 6. Deploy Firestore rules, indexes, and the dist/ site to Firebase Hosting
firebase deploy --only firestore:rules,firestore:indexes,hosting
```

Verify that your default Firebase URL (`https://<YOUR_PROJECT_ID>.web.app`) loads cleanly before connecting a custom domain.

---

### STEP 2: Open Firebase Console
Go to https://console.firebase.google.com/ and open your DrawMagic project.

### STEP 3: Navigate to Hosting
In the left sidebar, click **Build → Hosting**.

### STEP 4: Select "Add custom domain"
Click the **Add custom domain** button in the Hosting dashboard.

### STEP 5: Enter Your Domain (`drawmagic.firebase` or your registered public domain)
1. First, enter your root domain (`drawmagic.firebase`, or your publicly registered domain if using a public ICANN TLD).
2. Also add the `www` subdomain (`www.drawmagic.firebase` or `www.<your-domain>`) and choose the option to **Redirect `www` to the root domain** so the root domain serves as the canonical URL.

### STEP 6: Copy the Exact Verification TXT Record Displayed by Firebase
Firebase will display a unique DNS **TXT** ownership verification record for your domain.
- **Important:** Never invent or guess DNS records or IP addresses. Always copy the exact values shown in your Firebase Hosting wizard.

### STEP 7: Open Your Domain Registrar's DNS Management Page
Sign in to the registrar or DNS provider managing your domain and open **DNS Settings / Manage DNS**.

> **Warning Before Editing DNS Records:**
> - **Do NOT delete existing `MX`, `SPF/DKIM`, or email-related `TXT` records** unless you understand them—deleting `MX` or email `TXT` records will break email delivery.
> - **Keep the Firebase ownership `TXT` record** permanently as instructed by Firebase so your domain remains verified.
> - Only remove conflicting old `A`, `AAAA`, or `CNAME` records for `@` (root) and `www` that point to a previous web host.

### STEP 8: Add the Exact TXT, A, AAAA, or CNAME Records Requested by Firebase
Enter the exact records provided by the Firebase Hosting setup wizard:
1. Add the **TXT** record for domain ownership verification (`Host: @` or your domain name as required by your DNS panel).
2. Once ownership verifies, Firebase will display the exact **A** (and/or **AAAA** / **CNAME**) records for your root domain and `www` subdomain. Add those exact values in your DNS table.

### STEP 9: Verify the Domain in Firebase Console
Return to the Firebase Hosting wizard and click **Verify** / **Finish**. DNS propagation typically takes between 15 minutes and 24 hours depending on your DNS TTL.

### STEP 10: Wait for Firebase to Provision the SSL Certificate
After DNS records propagate, Firebase Hosting automatically requests and installs a free managed SSL certificate.
- Status will progress from *Needs setup* → *Pending* → **Connected**.
- Do not assume the domain is connected until Firebase Hosting explicitly displays **Connected**.

### STEP 11: Add Authorized Domains for Authentication & Test HTTPS
Before testing login on your domain, authorize both domains in Firebase Authentication:

1. In **Firebase Console → Authentication → Settings → Authorized domains**, click **Add domain** and add:
   - `drawmagic.firebase` (or your active root domain)
   - `www.drawmagic.firebase` (or your active `www` domain)
2. **Email/Password Authentication:** Automatically works on all domains listed under **Authorized domains**.
3. **Google Sign-In (OAuth):**
   - Adding your domain under **Firebase Authentication → Authorized domains** enables `signInWithPopup` on that domain.
   - If you configure custom OAuth branding in Google Cloud Console (`APIs & Services → OAuth consent screen` & `Credentials`), ensure your custom domain is listed under Authorized domains and `https://<YOUR_PROJECT_ID>.firebaseapp.com/__/auth/handler` remains intact as an authorized redirect URI.

---

## Custom Domain Verification Checklist

Once Firebase Hosting shows **Connected**, verify every item below:

- [ ] Root domain (`https://drawmagic.firebase` or your active root domain) loads DrawMagic cleanly.
- [ ] WWW domain (`https://www.drawmagic.firebase` or `www.<your-domain>`) redirects cleanly to the root domain.
- [ ] Browser address bar shows a valid HTTPS padlock with zero certificate warnings.
- [ ] Email/Password & Google **Login**, **Registration**, and **Password Reset** work on the domain.
- [ ] Protected **Dashboard** (`/dashboard`) and **Admin Console** (`/admin`) load and connect to Cloud Firestore.
- [ ] **Drawing Studio** (`/studio`) and **Kids Colouring** (`/kids-colouring`) draw, save to IndexedDB, and export PNG/JPEG/PDF.
- [ ] Refreshing (`F5`) on nested routes such as `/studio`, `/templates`, and `/my-drawings` loads the SPA without 404 errors.
- [ ] Mobile layout and touch drawing work cleanly on Android and iPhone browsers.
