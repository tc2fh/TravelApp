import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { t } from "@/lib/i18n";
import { TripList } from "@/components/home/TripList";

const isMockMode = !process.env.ANTHROPIC_API_KEY;

export default function HomePage() {
  return (
    <main className="container mx-auto max-w-4xl px-4 py-10 sm:py-16">
      {isMockMode ? (
        <div
          role="status"
          className="mb-6 rounded-md border border-warning bg-warning/10 px-4 py-3 text-sm text-foreground"
        >
          {t("home.mockBanner")}
        </div>
      ) : null}

      <header className="mb-12 text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
          {t("home.title")}
        </h1>
        <p className="mt-4 text-base text-muted-foreground sm:text-lg">
          {t("home.subtitle")}
        </p>
        <div className="mt-8">
          <Button asChild size="lg">
            <Link href="/plan">{t("home.cta")}</Link>
          </Button>
        </div>
      </header>

      <section aria-labelledby="recent-trips" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle id="recent-trips">{t("home.recent")}</CardTitle>
          </CardHeader>
          <CardContent>
            <TripList />
          </CardContent>
        </Card>
      </section>

      <footer className="mt-12 text-center text-xs text-muted-foreground">
        <Link href="/privacy" className="underline-offset-4 hover:underline">
          Privacy
        </Link>
      </footer>
    </main>
  );
}
