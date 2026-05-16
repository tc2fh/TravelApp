import { t } from "@/lib/i18n";
import { TOTAL_STEPS } from "@/lib/wizard/state";

export function ProgressBar({ step }: { step: number }) {
  return (
    <div className="space-y-2" aria-label={`Wizard progress: step ${step} of ${TOTAL_STEPS}`}>
      <div className="flex items-baseline justify-between">
        <p className="text-sm font-medium">{t("wizard.step", { n: step, total: TOTAL_STEPS })}</p>
      </div>
      <div className="h-2 w-full rounded-full bg-secondary" role="progressbar" aria-valuemin={1} aria-valuemax={TOTAL_STEPS} aria-valuenow={step}>
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
        />
      </div>
    </div>
  );
}
