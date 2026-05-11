# THE MIGHTY 318 — Deployment Guide (Vercel)

## What's in this folder

```
mighty318/
├── index.html                  ← Main homepage
├── vercel.json                 ← Vercel configuration (don't touch)
├── pages/
│   └── assessment.html         ← AI Assessment page
├── css/
│   ├── style.css               ← Main styles
│   └── assessment.css          ← Assessment page styles
├── js/
│   ├── main.js                 ← Nav & animations
│   └── assessment.js           ← AI chat logic
└── api/
    └── chat.js                 ← Secure API backend (don't touch)
```

---

## STEP 1 — Get your Anthropic API Key

1. Go to **console.anthropic.com** and create an account
2. Go to **API Keys** and create a new key
3. Copy it — you'll need it in Step 3

---

## STEP 2 — Deploy to Vercel

1. Go to **vercel.com** and sign up (free)
2. From the dashboard, click **"Add New"** → **"Project"**
3. Choose **"deploy without Git"** or drag and drop the folder if prompted
4. Drop the entire `mighty318` folder
5. Click **Deploy** — Vercel gives you a live URL in about 30 seconds

---

## STEP 3 — Add your API Key (IMPORTANT)

This is what makes the AI chat work:

1. In Vercel, go to your project → **Settings** → **Environment Variables**
2. Click **"Add New"**
3. Set:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** *(paste your API key from Step 1)*
   - **Environment:** tick all three — Production, Preview, Development
4. Click **Save**
5. Go to **Deployments** → click the three dots on your latest deploy → **Redeploy**

---

## STEP 4 — Connect your custom domain

1. In Vercel, go to your project → **Settings** → **Domains**
2. Type in your domain (e.g. `themighty318.com`) and click **Add**
3. Vercel shows you DNS records to add
4. Log into wherever your domain is registered (GoDaddy, Namecheap, etc.)
5. Find **DNS settings** and add the records Vercel gives you
6. Wait 10–30 minutes — your site will be live on your domain

---

## STEP 5 — Update your email address

Open `js/assessment.js` and replace:
```
hello@themighty318.com
```
...with your actual email address. This is where the "Work With Us" button sends people after their assessment.

---

## Future updates

Any time you want changes to the website — new text, new sections, new pages — just come back here and tell me what you want. I'll update the files and give you a new zip to drag and drop.

---

## Costs

- **Vercel hosting:** Free
- **Custom domain:** ~$12/year (you already have this)
- **AI assessment:** ~$0.01–0.03 per conversation via Anthropic

---

*Built for The Mighty 318*
