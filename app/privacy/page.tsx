import Link from "next/link";
import { t } from "@/lib/i18n";

export default function PrivacyPage() {
  return (
    <main className="container mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-2xl font-bold">{t("privacy.title")}</h1>
      <p className="mt-4 text-muted-foreground">{t("privacy.body")}</p>
      <p className="mt-8">
        <Link href="/" className="text-primary underline-offset-4 hover:underline">
          ← Back home
        </Link>
      </p>
    </main>
  );
}
