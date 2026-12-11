# Session 4 Plan — Go Live on Vercel (free)

> Goal: public URL anyone can use. Cost: **$0** (Vercel Hobby + Supabase Free).
> Pre-reqs: GitHub repo (session 3) + Singapore Supabase project healthy (session 2).

## Steps

1. **vercel.com → Sign up with GitHub → "Add New Project" → import the SCMS repo.**
2. Framework preset: **Next.js** (auto-detected). Build settings: default.
3. **Environment Variables** (from `.env.example` — fill real values, never commit them):
   - `NEXT_PUBLIC_SUPABASE_URL` → new Singapore project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` → publishable anon key
   - `SUPABASE_SERVICE_ROLE_KEY` → **server-only**, Edge Functions/routes
   - `NEXT_PUBLIC_SITE_URL` → the Vercel domain (e.g. `https://scms.vercel.app`)
4. **Deploy** → first build → get the live URL.
5. **Supabase Dashboard (new project) → Authentication → URL Configuration:**
   - Site URL = Vercel URL
   - Redirect URLs = `https://<vercel-domain>/**`
   - (Password policy: min 10 + HIBP + CAPTCHA — same dashboard page, do it here once)
6. **Smoke test from the public URL:** login → one dashboard → one write → file upload → logout.
7. Custom domain (optional, later): Vercel Domains → add → point DNS.

## Why Vercel and not GitHub Pages

GitHub Pages serves static files only — no server routes, no Next.js SSR, no secrets handling.
Vercel is the native host for Next.js (same company as Next.js), has a free tier, and keeps
secrets server-side. Alternatives (Netlify, Render) work too; Vercel is the default choice.

## Cost guardrails

- Vercel Hobby: free for personal/non-commercial use; no credit card.
- Supabase Free: 2 active projects limit — after migration verified, old Sydney project can be
  deleted (with owner approval) to stay within limits, **after** taking a final `.sql.gz` dump.
- NEVER add a payment method without explicit owner approval.
