import type { Metadata } from "next";
import "./globals.css";
import { ToastHost } from "@/components/ui/toast";

export const metadata: Metadata = {
  title: "Travel Itinerary Planner",
  description: "Generate personalized day-by-day travel itineraries.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ToastHost>{children}</ToastHost>
      </body>
    </html>
  );
}
