"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { v4 as uuid } from "uuid";
import { ProgressBar } from "./ProgressBar";
import { Step1Destinations } from "./Step1Destinations";
import { Step2Travelers } from "./Step2Travelers";
import { Step3Budget } from "./Step3Budget";
import { Step4Pace } from "./Step4Pace";
import { Step5Dietary } from "./Step5Dietary";
import { Step6Review } from "./Step6Review";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";
import { TOTAL_STEPS, clampStep, decodeDraft, encodeDraft } from "@/lib/wizard/state";
import { tripInputSchema, type TripDraft, type TripInput } from "@/lib/schemas";
import { useToast } from "@/components/ui/toast";

export function Wizard() {
  const router = useRouter();
  const search = useSearchParams();
  const toast = useToast();

  const initialStep = clampStep(Number(search.get("step") ?? 1));
  const initialDraft = decodeDraft(search.get("data"));

  const [step, setStep] = useState(initialStep);
  const [draft, setDraft] = useState<TripDraft>(initialDraft);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Persist state to URL whenever it changes.
  useEffect(() => {
    const params = new URLSearchParams();
    params.set("step", String(step));
    params.set("data", encodeDraft(draft));
    router.replace(`/plan?${params.toString()}`, { scroll: false });
  }, [step, draft, router]);

  const setField = useCallback((patch: Partial<TripDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const goNext = useCallback(() => {
    setError(null);
    const result = validateStep(step, draft);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
  }, [step, draft]);

  const goBack = useCallback(() => {
    setError(null);
    setStep((s) => Math.max(1, s - 1));
  }, []);

  const goTo = useCallback((target: number) => {
    setError(null);
    setStep(clampStep(target));
  }, []);

  const submit = useCallback(async () => {
    setError(null);
    const tripInput: TripInput = {
      id: draft.id ?? uuid(),
      createdAt: new Date().toISOString(),
      days: draft.days!,
      startDate: draft.startDate,
      destinations: (draft.destinations ?? []).map((d, i) => ({
        name: d.name!,
        placeId: d.placeId,
        arrivalDay: d.arrivalDay ?? i + 1,
        nights: d.nights ?? 1,
      })),
      budget: {
        amount: draft.budget!.amount!,
        currency: draft.budget!.currency!,
        flexibilityPct: draft.budget!.flexibilityPct ?? 10,
      },
      travelers: {
        count: draft.travelers!.count!,
        ageBands: draft.travelers!.ageBands!,
      },
      pace: draft.pace!,
      dietary: draft.dietary ?? [],
      notes: draft.notes,
    };
    const validated = tripInputSchema.safeParse(tripInput);
    if (!validated.success) {
      setError(validated.error.issues[0]?.message ?? "Invalid trip");
      return;
    }
    setSubmitting(true);
    if (!navigator.onLine) {
      setSubmitting(false);
      setError(t("gen.offline"));
      return;
    }
    // Stash the input in sessionStorage so the trip page can pick it up
    // without a roundtrip through query params (which would explode in size).
    sessionStorage.setItem(
      `pending-trip:${validated.data.id}`,
      JSON.stringify(validated.data),
    );
    router.push(`/trip/${validated.data.id}?new=1`);
  }, [draft, router]);

  const stepEl = useMemo(() => {
    switch (step) {
      case 1:
        return <Step1Destinations draft={draft} setField={setField} />;
      case 2:
        return <Step2Travelers draft={draft} setField={setField} />;
      case 3:
        return <Step3Budget draft={draft} setField={setField} />;
      case 4:
        return <Step4Pace draft={draft} setField={setField} />;
      case 5:
        return <Step5Dietary draft={draft} setField={setField} />;
      case 6:
        return <Step6Review draft={draft} goTo={goTo} />;
      default:
        return null;
    }
  }, [step, draft, setField, goTo]);

  return (
    <div className="space-y-6">
      <ProgressBar step={step} />
      {stepEl}
      {error ? (
        <p role="alert" className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <nav
        className="flex items-center justify-between gap-2 pt-4"
        aria-label="Wizard navigation"
      >
        <div>
          {step > 1 ? (
            <Button variant="outline" onClick={goBack} type="button">
              {t("wizard.back")}
            </Button>
          ) : null}
        </div>
        <div className="flex gap-2">
          {step === 5 ? (
            <Button variant="ghost" onClick={goNext} type="button">
              {t("wizard.skip")}
            </Button>
          ) : null}
          {step < TOTAL_STEPS ? (
            <Button onClick={goNext} type="button">
              {t("wizard.next")}
            </Button>
          ) : (
            <Button onClick={submit} disabled={submitting} type="button">
              {submitting ? "…" : t("wizard.generate")}
            </Button>
          )}
        </div>
      </nav>
    </div>
  );
}

function validateStep(step: number, draft: TripDraft): { ok: true } | { ok: false; error: string } {
  if (step === 1) {
    const dests = draft.destinations ?? [];
    if (dests.length === 0) return { ok: false, error: "Add at least one destination." };
    if (dests.some((d) => !d.name)) return { ok: false, error: "Each destination needs a name." };
    if (!draft.days || draft.days < 1 || draft.days > 21)
      return { ok: false, error: "Total days must be between 1 and 21." };
    if (dests.length > draft.days)
      return { ok: false, error: "You need at least one night per destination." };
    const sumNights = dests.reduce((acc, d) => acc + (d.nights ?? 1), 0);
    if (sumNights > draft.days)
      return {
        ok: false,
        error: "Sum of nights across destinations cannot exceed total days.",
      };
    return { ok: true };
  }
  if (step === 2) {
    const t = draft.travelers;
    if (!t || !t.count || t.count < 1) return { ok: false, error: "Add at least one traveler." };
    if (!t.ageBands || t.ageBands.length !== t.count)
      return { ok: false, error: "Pick an age range for every traveler." };
    return { ok: true };
  }
  if (step === 3) {
    const b = draft.budget;
    if (!b || !b.amount || b.amount <= 0) return { ok: false, error: "Budget must be greater than 0." };
    if (!b.currency) return { ok: false, error: "Pick a currency." };
    return { ok: true };
  }
  if (step === 4) {
    if (!draft.pace) return { ok: false, error: "Pick a pace." };
    return { ok: true };
  }
  return { ok: true };
}
