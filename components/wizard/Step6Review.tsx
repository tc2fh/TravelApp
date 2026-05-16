"use client";

import { Button } from "@/components/ui/button";
import { bandLabel } from "@/lib/ageBands";
import { paceToTargets } from "@/lib/paceRules";
import type { TripDraft } from "@/lib/schemas";
import { formatCurrency } from "@/lib/utils";

interface Props {
  draft: TripDraft;
  goTo: (step: number) => void;
}

export function Step6Review({ draft, goTo }: Props) {
  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold">Review your trip</h2>
        <p className="text-sm text-muted-foreground">Click any section to edit it.</p>
      </header>

      <dl className="space-y-4">
        <Section label="Destinations & days" onEdit={() => goTo(1)}>
          <ul className="list-disc pl-5">
            {(draft.destinations ?? []).map((d, i) => (
              <li key={i}>
                {d.name} — {d.nights} night{d.nights === 1 ? "" : "s"}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-muted-foreground">
            {draft.days} total day{draft.days === 1 ? "" : "s"}
            {draft.startDate ? ` starting ${draft.startDate}` : ""}
          </p>
        </Section>

        <Section label="Travelers" onEdit={() => goTo(2)}>
          <p>
            {draft.travelers?.count} traveler
            {draft.travelers?.count === 1 ? "" : "s"}:{" "}
            {(draft.travelers?.ageBands ?? []).map(bandLabel).join(", ")}
          </p>
        </Section>

        <Section label="Budget" onEdit={() => goTo(3)}>
          {draft.budget ? (
            <p>
              {formatCurrency(draft.budget.amount ?? 0, draft.budget.currency ?? "USD")} ±{" "}
              {draft.budget.flexibilityPct}%
            </p>
          ) : null}
        </Section>

        <Section label="Pace" onEdit={() => goTo(4)}>
          <p className="capitalize">{draft.pace}</p>
          {draft.pace ? (
            <p className="text-sm text-muted-foreground">
              {paceToTargets(draft.pace).description}
            </p>
          ) : null}
        </Section>

        <Section label="Dietary" onEdit={() => goTo(5)}>
          <p>
            {draft.dietary && draft.dietary.length > 0
              ? draft.dietary.join(", ")
              : "No restrictions"}
          </p>
          {draft.notes ? (
            <p className="text-sm text-muted-foreground">Notes: {draft.notes}</p>
          ) : null}
        </Section>
      </dl>
    </div>
  );
}

function Section({
  label,
  children,
  onEdit,
}: {
  label: string;
  children: React.ReactNode;
  onEdit: () => void;
}) {
  return (
    <div className="rounded-md border p-4">
      <div className="flex items-center justify-between">
        <dt className="text-sm font-medium">{label}</dt>
        <Button variant="link" type="button" onClick={onEdit} className="h-auto p-0">
          Edit
        </Button>
      </div>
      <dd className="mt-2 text-sm">{children}</dd>
    </div>
  );
}
