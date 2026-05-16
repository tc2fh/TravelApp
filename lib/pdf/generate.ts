"use client";

import type { Itinerary, TripInput } from "../schemas";
import { formatCurrency, formatDate } from "../utils";

// react-pdf is heavy and ESM-only at runtime; we lazy-import it so it doesn't
// land in the SSR bundle.
export async function generateItineraryPdf(
  tripInput: TripInput,
  itinerary: Itinerary,
): Promise<Blob> {
  const { pdf, Document, Page, Text, View, StyleSheet } = await import("@react-pdf/renderer");
  const React = await import("react");

  const styles = StyleSheet.create({
    page: { padding: 40, fontSize: 11, fontFamily: "Helvetica" },
    h1: { fontSize: 22, marginBottom: 4, fontFamily: "Helvetica-Bold" },
    h2: { fontSize: 14, marginTop: 16, marginBottom: 6, fontFamily: "Helvetica-Bold" },
    sub: { fontSize: 10, color: "#555", marginBottom: 12 },
    activity: { marginVertical: 4, paddingLeft: 8, borderLeft: "1pt solid #ddd" },
    time: { fontSize: 9, color: "#666" },
    title: { fontSize: 11, fontFamily: "Helvetica-Bold" },
    desc: { fontSize: 10, color: "#333" },
    meta: { fontSize: 9, color: "#666", marginTop: 2 },
  });

  const dest = tripInput.destinations.map((d) => d.name).join(" → ");

  const Doc = React.createElement(
    Document,
    null,
    React.createElement(
      Page,
      { size: "A4", style: styles.page },
      React.createElement(Text, { style: styles.h1 }, dest),
      React.createElement(
        Text,
        { style: styles.sub },
        `${tripInput.days} day${tripInput.days === 1 ? "" : "s"} · ${tripInput.travelers.count} traveler${tripInput.travelers.count === 1 ? "" : "s"} · ${formatCurrency(tripInput.budget.amount, tripInput.budget.currency)} budget · Total ${formatCurrency(itinerary.totalEstimatedCost.amount, itinerary.totalEstimatedCost.currency)}${tripInput.startDate ? ` · starts ${formatDate(tripInput.startDate)}` : ""}`,
      ),
      ...itinerary.days.map((d) =>
        React.createElement(
          View,
          { key: d.dayNumber, wrap: false },
          React.createElement(
            Text,
            { style: styles.h2 },
            `Day ${d.dayNumber} — ${d.destination}${d.date ? ` (${formatDate(d.date)})` : ""}`,
          ),
          React.createElement(Text, { style: styles.desc }, d.summary),
          ...d.activities.map((a) =>
            React.createElement(
              View,
              { key: a.id, style: styles.activity },
              React.createElement(Text, { style: styles.time }, `${a.startTime}–${a.endTime} · ${a.type}`),
              React.createElement(Text, { style: styles.title }, a.title),
              React.createElement(Text, { style: styles.desc }, a.description),
              React.createElement(
                Text,
                { style: styles.meta },
                `${a.location.name}${a.location.address ? ` · ${a.location.address}` : ""} · ${formatCurrency(a.estimatedCost.amount, a.estimatedCost.currency)}${a.notes ? ` · ${a.notes}` : ""}`,
              ),
            ),
          ),
        ),
      ),
    ),
  );

  return await pdf(Doc).toBlob();
}
