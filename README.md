# DrawMagic – All-in-One Online Drawing & Creative SaaS Platform

**Tagline:** *Imagine. Draw. Create Magic.*

DrawMagic is a ₹0-budget, browser-based drawing and kids colouring SaaS built with **React, TypeScript, Vite, Tailwind CSS, HTML5 Canvas, IndexedDB, Firebase Authentication, Cloud Firestore, and Firebase Hosting (Spark plan)**.

---

## Key Features Implemented

- **Professional Drawing Studio (`/studio`)**:
  - Tools: Pencil, Brush, Marker, Eraser, Line, Rectangle, Circle, Triangle, Arrow, Text Tool, Colour Picker (Eyedropper), Scanline Flood Fill, Background Colour/Transparent/White modes, Clear Layer.
  - Controls: Brush size (`1–80px`), Opacity (`10–100%`), Shape fill toggle, Custom canvas dimensions, Zoom (`25%–300%`), 30-step Undo/Redo, Alignment Grid toggle, Full-Screen mode, Keyboard shortcuts (`P`, `B`, `M`, `E`, `G`, `I`, `T`, `L`, `R`, `O`, `Ctrl+Z`, `Ctrl+Y`, `Ctrl+S`), Mouse + Touch + Stylus pointer events.
  - Multi-Layer Engine: Add, delete, rename (double-click), show/hide, and reorder layers.
  - File Operations: New, Open from IndexedDB, Save + 4s throttled Autosave, Duplicate, Rename, Download PNG, Download JPEG, Export A4 PDF, and Direct Print.
- **Kids Colouring Studio (`/kids-colouring`)**:
  - 13 original categories: Animals, Birds, Flowers, Fruits, Vegetables, Vehicles, Cartoon-style original characters, Alphabets, Numbers, Shapes, Nature, Festivals, and Educational colouring.
  - Dual-layer canvas preserves crisp black outlines while supporting Click-to-Fill flood fill, Freehand Brush, Eraser, Undo/Redo, PNG Download, Print, and Local Save.
- **Template Library (`/templates`) & Gallery (`/gallery`)**:
  - Searchable, category-filtered bundled templates and sample artworks, recently used tracking, preview modal, favourite toggling (`userFavorites`), download, print, and copy share link.
- **Personal Library (`/my-drawings`) & Dashboard (`/dashboard`)**:
  - IndexedDB persistence for all drawings with Grid/List view, search, sort, rename, duplicate, delete, and `.drawmagic.json` backup/restore.
- **Authentication & Security**:
  - Google Sign-In + Email/Password login, registration, email verification checks, and password reset via Firebase Auth.
  - Hardened `firestore.rules` validated with `@firebase/eslint-plugin-security-rules`.
- **Admin Console (`/admin`)**:
  - Server-enforced via Firestore Security Rules (`parthi1010891@gmail.com` verified bootstrap or `/admins/{uid}` document in Firestore Console).
- **Pricing (`/pricing`) & AI Art Generator (`/ai-studio`)**:
  - Plans (`FREE ₹0`, `PRO ₹99/mo`, `CREATOR ₹299/mo`, `SCHOOL ₹999/mo`) wired to server-side Razorpay order creation & HMAC-SHA256 verification in `server.ts` using `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` environment secrets.
  - AI Art Generator interface preview with generation disabled until a free permitted backend is available (no fake results or exposed API keys).

---

## Architecture & Folder Structure

```text
├── firebase.json                 # Firebase Hosting (dist + SPA rewrite) & Firestore config
├── .firebaserc                   # Default Firebase project mapping
├── firestore.rules               # Hardened Firestore security rules
├── firestore.indexes.json        # Composite Firestore indexes
├── firebase-blueprint.json       # Intermediate schema blueprint
├── firebase-applet-config.json   # Client Firebase config (auto-generated)
├── CUSTOM_DOMAIN_SETUP.md        # Step-by-step custom domain & SSL guide
├── public/
│   ├── robots.txt
│   └── sitemap.xml
└── src/
    ├── assets/images/            # Bundled high-resolution studio & gallery art
    ├── components/               # Layout (3-zone header/footer) & ErrorBoundary
    ├── context/                  # AuthContext, RouterContext, ThemeContext
    ├── data/catalog.ts           # Bundled kids colouring, templates, gallery catalog
    ├── lib/                      # firebase.ts, indexedDb.ts, canvasEngine.ts, exportUtils.ts
    ├── pages/                    # All 17 public, studio, dashboard, and admin pages
    └── types/drawmagic.ts        # Shared TypeScript interfaces
```

---

## Firebase Spark (₹0 Free Tier) Setup & Deployment Guide

> **Important Note on Email/Password Authentication:**  
> Google Sign-In is enabled automatically during setup. To allow Email/Password registration and login, enable **Email/Password** in Firebase Console → **Authentication** → **Sign-in method**.  
> **Note on Admin Role:** Admin write access is enforced by `firestore.rules`. To grant additional admins safely on the Spark plan without Cloud Functions, open **Firestore Database** in Firebase Console and create a document at `admins/<USER_UID>`.

### Step-by-Step Deployment (Windows 11 / PowerShell)

*No manual `.env` file or environment variables are required—Firebase is pre-configured in `firebase-applet-config.json` and custom domain settings (`drawmagic.firebase`) are configured in `src/lib/siteConfig.ts` (see `CUSTOM_DOMAIN_SETUP.md`).*

1. **Create a Firebase Project** (if using your own project instead of the provisioned one) at https://console.firebase.google.com/ and confirm it is on the **Spark (₹0 free)** plan.
2. **Enable Authentication** in Firebase Console → Authentication → Sign-in method (enable **Google** and **Email/Password**).
3. **Create Cloud Firestore Database** in Firebase Console → Firestore Database (Production mode).
4. **Install Dependencies & Build the Project**:
   ```powershell
   npm install
   npm run build
   ```
   Verify that the `dist/` folder was generated with `index.html` and compiled assets.
5. **Install Firebase CLI**:
   ```powershell
   npm install -g firebase-tools
   ```
6. **Sign in to Firebase CLI**:
   ```powershell
   firebase login
   ```
7. **Select or Initialize Hosting Project**:
   If switching to your own Firebase project, run:
   ```powershell
   firebase use --add
   ```
   *(This repository already includes `firebase.json`, `.firebaserc`, `firestore.rules`, and `firestore.indexes.json` configured for `dist` SPA hosting.)*
   If you re-run `firebase init hosting`:
   - Choose `dist` as your public directory
   - Configure as a single-page app (`Yes` — rewrite all URLs to `/index.html`)
   - Do **not** overwrite `dist/index.html`
8. **Deploy Rules & Hosting**:
   ```powershell
   firebase deploy --only firestore:rules,firestore:indexes,hosting
   ```
9. **Verify Your Live Site**:
   - Open the Hosting URL printed by the CLI (`https://<PROJECT_ID>.web.app`).
   - Hard-refresh (`Ctrl+F5`) on `/studio` and `/kids-colouring` to confirm SPA rewrites work.
   - Sign in on `/login` and confirm your profile appears in `/dashboard`.

---

## Deploying on Vercel (Free Hobby Tier — Public Link for Anyone)

This repository includes `vercel.json` and Vercel Serverless Functions under `api/payments/` pre-configured for both Vite SPA routing (`/((?!api/).*) -> /index.html`) and server-side Razorpay checkout (`/api/payments/status`, `/api/payments/create-order`, `/api/payments/verify`).

1. Push this project to a GitHub repository (or install Vercel CLI: `npm install -g vercel`).
2. Import the repository at https://vercel.com/new (or run `vercel --prod` in PowerShell). Vercel automatically detects `vercel.json` (`npm run build` → `dist`) and deploys `/api/payments/*` as serverless functions.
3. **Add Razorpay Secrets in Vercel (for paid plans on `/pricing`):** Open **Vercel Project → Settings → Environment Variables** and add:
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
   Then trigger a redeploy so the serverless functions pick them up.
4. **Enable Firebase Login on your Vercel URL:** Open **Firebase Console → Authentication → Settings → Authorized domains** and add `<your-app>.vercel.app`, and verify Google / Email-Password are enabled under **Sign-in method**.

---

## Testing Checklist

- [ ] **Authentication**: Google Sign-In, Email/Password register, Email verification refresh, Login, Password reset email, Logout.
- [ ] **Drawing Studio**: Mouse, touch/stylus drawing with Pencil, Brush, Marker, Eraser, Line, Rect, Circle, Triangle, Arrow, Text, Eyedropper, Flood Fill, Background modes, Grid, Zoom, Fullscreen, Undo/Redo, Layers (add/rename/reorder/hide/delete).
- [ ] **Persistence**: Autosave + manual Save in Drawing Studio, reload browser, reopen from Open modal or `/my-drawings`.
- [ ] **Export & Print**: Download PNG, Download JPEG, Export A4 PDF, Print preview.
- [ ] **My Drawings**: Grid/List toggle, Search, Sort, Rename, Duplicate, Delete, Export `.drawmagic.json` backup, Restore backup.
- [ ] **Kids Colouring**: Category filter across all 13 categories, Click-to-Fill preserving outlines, Brush, Eraser, Undo/Redo, Save Progress, Download PNG, Print.
- [ ] **Templates & Gallery**: Search, Category filter, Preview, Open in Studio, Favourite toggle, Share link copy.
- [ ] **Responsive & Theme**: Desktop (1440px), Tablet, Mobile drawer navigation, Light & Dark mode toggle.
- [ ] **Security**: Firestore rules pass `npx eslint firestore.rules` and protect `users`, `userSettings`, `userFavorites`, `appSettings`, `templateMetadata`, `categories`, and `admins`.
