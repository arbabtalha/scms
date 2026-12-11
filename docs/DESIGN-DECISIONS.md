# SCMS design decisions

## Direction

**Baseline:** the Almanac material from `design-craft.zip`, implemented as an index-first school register rather than a generic KPI dashboard. The system is an operational reference for attendance, people, learning records and fees; Almanac's cool slate paper, exact tables and restrained single signal suit those jobs. The login keeps the same type and ink/slate palette, with a quiet architectural line mark derived from the school-as-record idea.

The design-craft archive contains a theme library and app-screen guidance rather than a matching SCMS mockup set. I sampled its Almanac, Editorial, Blueprint and Atelier theme plates. Almanac's own tokenized reference is the closest fit: unlike Editorial it is an app/reference material; unlike Blueprint it doesn't make a technical drawing language the product; unlike Atelier it stays cooler and less boutique. Its index-first composition and ruled register take the role of a list/dashboard baseline. No unverified mockup content was represented as an SCMS screenshot.

## Token choices

Tokens are in `src/app/globals.css` and follow `design-craft/references/themes/almanac.md`:

- cool slate page (`oklch(84% 0.012 245)`) with two paper steps and a pale record sheet;
- blue-black ink and two rule weights; square corners and no card shadows;
- one deep magenta signal, reserved for the mark, focus, links and the primary invitation action;
- Hanken Grotesk for headings/navigation, Newsreader for prose and labels, IBM Plex Mono for comparable figures;
- a compact 4/8/12/16/24/32/48/64 spacing scale; 248px desktop rail and 1320px content measure.

Fonts are self-hosted from Fontsource packages and fall back to system faces. The shell follows the app-screen guidance: role and school named in the chrome, navigation recedes, counts are plain typography, tables use alignment and hairlines, there are no invented growth deltas or decorative spark lines, and data states distinguish loading, zero, error and missing values.

## Assets

The selected reference assets are 16 individual Bootstrap Icons SVGs in `public/icons/` (building, people, mortarboard, calendar-check, clipboard-check, cash, book, bus-front, bar-chart, bell, gear, box-arrow-right, receipt, file-earmark-text, credit-card and house). They are included individually with their MIT notice. The 53 MB SVG archive was inventoried but not copied wholesale. The custom SCMS mark is inline SVG; it is not presented as an official logo.

## Product and security decisions

- The nine roadmap roles are surfaced; the database's `transport_manager` role supplies the driver/transport view. `branch_admin` and `staff` are also supported because they exist in the schema.
- Supabase RLS is the tenant boundary. The active workspace is selected from the signed-in user's memberships; a workspace cookie is re-validated server-side. A client filter only narrows the view and never grants access if altered; the active user's database policies determine returned rows.
- Browser code receives only the publishable/anon key. Invitation is a server route using a server-only environment variable and a server-derived institution membership. It does not permit self-signup or institution-admin role assignment.
- The target Supabase project was inspected read-only. No migrations, data writes, settings changes, or key changes were made.
