# Rumi — Your Healing Companion
### Deploy to your phone in 10 minutes

---

## What's inside
```
rumi-pwa/
├── public/
│   ├── index.html       ← PWA shell with iPhone safe-area support
│   ├── manifest.json    ← App name, icon, theme color
│   └── sw.js            ← Service worker (offline support)
├── src/
│   ├── index.js         ← React entry + SW registration
│   └── App.jsx          ← The full Rumi app
├── package.json
├── vercel.json          ← Vercel deploy config
└── README.md
```

---

## Step 1 — Add your app icons

You need two PNG icons before deploying:
- `public/icon-192.png` (192×192px)
- `public/512.png` (512×512px)

Quick option: use [Favicon.io](https://favicon.io/favicon-generator/) — type "Rumi", pick a gold color (#D4A96A), download and rename the files.

---

## Step 2 — Deploy to Vercel (free)

**Option A — GitHub (recommended)**
1. Create a free account at [github.com](https://github.com)
2. Create a new repository called `rumi-app`
3. Upload all these files into it
4. Go to [vercel.com](https://vercel.com) → Sign up with GitHub
5. Click "Add New Project" → import your `rumi-app` repo
6. Vercel auto-detects everything → click **Deploy**
7. In ~2 minutes you get a live URL like `rumi-app.vercel.app`

**Option B — Vercel CLI (faster)**
```bash
npm install -g vercel
cd rumi-pwa
npm install
vercel --prod
```

---

## Step 3 — Install on your iPhone

1. Open Safari on your iPhone
2. Go to your Vercel URL (e.g. `rumi-app.vercel.app`)
3. Tap the **Share** button (box with arrow) at the bottom
4. Scroll down and tap **"Add to Home Screen"**
5. Tap **Add**

Rumi now lives on your home screen like a native app. ✦

---

## Step 4 — Custom domain (optional)

In Vercel dashboard → your project → Settings → Domains
Add `rumi.app` or `myrumiapp.com` — Vercel walks you through it.

Domain cost: ~$12/year on [Namecheap](https://namecheap.com) or [Cloudflare](https://cloudflare.com)

---

## Notes

- **Data**: stored in your phone's browser localStorage — private, no server needed
- **Offline**: works without internet after first load (service worker caches the app)
- **AI responses**: require internet connection (calls Anthropic API)
- **Updates**: every time you push to GitHub, Vercel auto-redeploys

---

*"The quieter you become, the more you can hear."*
