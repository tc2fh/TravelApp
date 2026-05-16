// MVP English-only. All UI strings flow through `t()` so v2 can swap in a real
// i18n provider without touching call sites.

const STRINGS: Record<string, string> = {
  // Home
  "home.title": "Plan a trip you'll love",
  "home.subtitle":
    "Tell us where you're going and we'll draft a day-by-day itinerary.",
  "home.cta": "Plan a trip",
  "home.recent": "Your trips",
  "home.empty": "No trips yet. Start one above to see it here.",
  "home.mockBanner":
    "Running in mock mode — set ANTHROPIC_API_KEY for real itineraries.",

  // Wizard
  "wizard.step": "Step {n} of {total}",
  "wizard.next": "Next",
  "wizard.back": "Back",
  "wizard.skip": "Skip",
  "wizard.generate": "Generate itinerary",
  "wizard.step1.title": "Where & how long",
  "wizard.step2.title": "Who's going",
  "wizard.step3.title": "Budget",
  "wizard.step4.title": "Pace",
  "wizard.step5.title": "Dietary",
  "wizard.step6.title": "Review & generate",

  // Generation
  "gen.statuses.0": "Finding the best spots…",
  "gen.statuses.1": "Balancing your budget…",
  "gen.statuses.2": "Pacing your days…",
  "gen.statuses.3": "Picking restaurants you'll love…",
  "gen.cancel": "Cancel",
  "gen.error": "Something went wrong generating your itinerary.",
  "gen.retry": "Try again",
  "gen.offline": "You're offline — connect to generate.",

  // Itinerary
  "trip.regenerate": "Regenerate",
  "trip.regenerateDay": "Regenerate day",
  "trip.exportPdf": "Export PDF",
  "trip.share": "Copy share link",
  "trip.shared": "Share link copied to clipboard.",
  "trip.budgetUnder": "Under budget",
  "trip.budgetWithin": "Within flex range",
  "trip.budgetOver": "Over budget",
  "trip.replace": "Replace",
  "trip.editTime": "Edit time",
  "trip.delete": "Delete",
  "trip.viewMap": "View on map",
  "trip.unverified": "Location not verified — confirm before traveling.",

  // Privacy
  "privacy.title": "Privacy",
  "privacy.body":
    "We don't collect personal information. Trips are stored only in your browser (IndexedDB).",
};

export function t(key: string, vars: Record<string, string | number> = {}): string {
  const raw = STRINGS[key] ?? key;
  return raw.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}
