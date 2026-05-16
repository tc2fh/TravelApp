import { Suspense } from "react";
import { Wizard } from "@/components/wizard/Wizard";

export default function PlanPage() {
  return (
    <main className="container mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <Suspense fallback={<p>Loading wizard…</p>}>
        <Wizard />
      </Suspense>
    </main>
  );
}
