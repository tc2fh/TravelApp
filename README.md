# Travel Itinerary Planner

Generate personalized day-by-day travel itineraries via Claude, enriched
with Google Places. No accounts, no servers — trips persist in
IndexedDB and can be shared via URL-hash links.

## Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS + shadcn-style primitives on Radix UI
- Zod schemas shared client/server
- Anthropic Claude (`claude-sonnet-4-6`) via tool-use for structured output
- Google Maps JS + Places API (New)
- IndexedDB (via `idb`) for local persistence
- `@react-pdf/renderer` for PDF export
- Vitest (unit + integration) + Playwright (e2e)

## Quick start

```bash
npm install
cp .env.example .env.local      # add keys if you have them
npm run dev
```

Open http://localhost:3000.

Without `ANTHROPIC_API_KEY` the app runs in **mock mode** — it generates
a deterministic placeholder itinerary so the wizard, persistence,
PDF, and share flows all work end-to-end. A banner on the home page
indicates mock mode.

Without `GOOGLE_MAPS_API_KEY` destination autocomplete falls back to a
static list of 20 popular cities and venue enrichment is skipped (each
activity is marked "Location not verified"). The map panel renders a
text fallback when `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is missing.

## Environment

| Var | Required | Purpose |
|-----|----------|---------|
| `ANTHROPIC_API_KEY` | for real itineraries | Server-side Claude key |
| `ANTHROPIC_MODEL` | no | Defaults to `claude-sonnet-4-6` |
| `GOOGLE_MAPS_API_KEY` | for real places | Server-side Places API |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | for interactive map | Client-side Maps JS loader |
| `RATE_LIMIT_DISABLED` | dev convenience | Skip the per-IP token bucket |

## Scripts

```
npm run dev          # local dev server
npm run build        # production build
npm start            # serve production build
npm run lint         # eslint
npm run typecheck    # tsc --noEmit
npm test             # vitest (unit + integration)
npm run test:e2e     # playwright (requires `npx playwright install` once)
```

## Architecture

```
app/
  page.tsx           — home: CTA + saved trips
  plan/page.tsx      — 6-step wizard, URL-encoded state
  trip/[id]/         — itinerary view (loads from idb or generates new)
  trip/share/        — read-only view from #share=<token>
  api/itinerary/     — generate, regenerate-day, replace-activity
  api/places/search  — Places proxy with LRU cache
components/
  wizard/            — Step1..Step6, ProgressBar, Wizard host
  itinerary/         — ActivityCard, BudgetMeter, MapPanel, ItineraryView
  ui/                — shadcn-style primitives
lib/
  schemas.ts         — single Zod source of truth for TripInput + Itinerary
  llm/               — Anthropic client, prompt, JSON schema tool, mock
  places/            — Google Places + mock fallback
  storage/           — idb wrapper + share encode/decode
  paceRules.ts, budget.ts, ageBands.ts, rateLimit.ts, i18n.ts, log.ts
```

## Notes

- All UI strings are wrapped in `t("key")` so v2 can add locales without
  refactor (`lib/i18n.ts`).
- The home page shows a mock-mode banner when `ANTHROPIC_API_KEY` is unset.
- The wizard encodes its entire state into `?step=…&data=…` so a refresh
  preserves progress.
- Pending trip data is staged in `sessionStorage` between `/plan` and
  `/trip/[id]?new=1` to avoid stuffing a full `TripInput` into the URL.

## Out of scope (per spec §2)

- User accounts / cloud sync
- Booking, payments, live pricing
- Native mobile apps
- Server-stored share links

## Privacy

We don't collect personal information. Trips are stored only in your
browser's IndexedDB. See `/privacy`.
