"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/lib/i18n";

const STATUS_KEYS = [
  "gen.statuses.0",
  "gen.statuses.1",
  "gen.statuses.2",
  "gen.statuses.3",
];

export function LoadingItinerary({ onCancel }: { onCancel: () => void }) {
  const [statusIdx, setStatusIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(
      () => setStatusIdx((i) => (i + 1) % STATUS_KEYS.length),
      2500,
    );
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="space-y-6" aria-busy="true" role="status">
      <div className="flex items-center justify-between gap-2">
        <p className="text-base font-medium" aria-live="polite">
          {t(STATUS_KEYS[statusIdx])}
        </p>
        <Button variant="ghost" onClick={onCancel}>
          {t("gen.cancel")}
        </Button>
      </div>

      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-4 w-1/2" />

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-2 rounded-md border p-4">
              <Skeleton className="h-5 w-1/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          ))}
        </div>
        <Skeleton className="hidden h-[400px] w-full lg:block" />
      </div>
    </div>
  );
}
