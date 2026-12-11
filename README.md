# SCMS

School Management System built with Next.js App Router, TypeScript and Supabase. The UI uses the Almanac slate-and-register design direction documented in `docs/DESIGN-DECISIONS.md`.

## Local setup

Requirements: Node.js 20+ and npm.

```sh
npm install
cp .env.example .env.local
```

Set these local environment variables:

- `NEXT_PUBLIC_SUPABASE_URL` — target Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — publishable/anon key only.
- `NEXT_PUBLIC_HCAPTCHA_SITE_KEY` — public site key from Supabase Dashboard → Authentication → CAPTCHA.
- `NEXT_PUBLIC_SITE_URL` — `http://localhost:3000` locally.
- `SUPABASE_SERVICE_ROLE_KEY` — optional, server-only; required only for the invitation endpoint. Never add it to a `NEXT_PUBLIC_` variable or browser code.

The sign-in screen is invite-only and requires a valid hCaptcha response. Supabase's CAPTCHA configuration must list the development hostname. Do not enable open signup to bypass the invitation flow.

Start the app:

```sh
npm run dev
```

Open `http://localhost:3000`. To verify a production compile and types:

```sh
npm run typecheck
npm run build
npm start
```

## Included surfaces

Role-aware shell and registers for institution admin, teacher, parent, student, accountant, principal, librarian, driver/transport manager, and platform admin; also branch admin and administrative staff. Lists use server-side pagination, explicit field projections and authenticated Supabase reads. The active workspace is resolved from the signed-in user's memberships; the workspace cookie is re-checked against membership, and RLS remains the authoritative tenant boundary even if a browser alters a filter. Invitation requests use the server-only service key and derive institution scope from the validated active membership.

The supplied Supabase project was used for read-only schema and seed-count inspection only. No database changes were made. See `docs/DEFERRED.md` for work and live-verification still required.

## Deployment

Import the repository into Vercel. Add the public Supabase URL/key, public hCaptcha site key, server-only service-role key (if invitations are needed), and deployed `NEXT_PUBLIC_SITE_URL`. Then add the Vercel site URL and `/auth/callback` to Supabase Auth's URL allow list. The detailed handoff is in `docs/VERCEL-DEPLOY.md`.

## License notes

Application code is delivered for the project owner. Included Bootstrap Icons retain their MIT attribution and license in `public/icons/`. Fontsource packages carry their own upstream licenses and are installed through npm.
