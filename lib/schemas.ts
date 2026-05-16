import { z } from "zod";

export const ageBandSchema = z.enum([
  "child",
  "teen",
  "young_adult",
  "adult",
  "senior",
]);
export type AgeBand = z.infer<typeof ageBandSchema>;

export const paceSchema = z.enum(["relaxed", "moderate", "packed"]);
export type Pace = z.infer<typeof paceSchema>;

export const dietaryRestrictionSchema = z.enum([
  "vegetarian",
  "vegan",
  "pescatarian",
  "gluten_free",
  "dairy_free",
  "nut_allergy",
  "shellfish_allergy",
  "halal",
  "kosher",
  "low_sodium",
  "diabetic_friendly",
]);
export type DietaryRestriction = z.infer<typeof dietaryRestrictionSchema>;

export const currencySchema = z.string().min(3).max(3);

export const destinationSchema = z.object({
  name: z.string().min(1),
  placeId: z.string().optional(),
  arrivalDay: z.number().int().min(1),
  nights: z.number().int().min(1),
});
export type Destination = z.infer<typeof destinationSchema>;

export const tripInputSchema = z
  .object({
    id: z.string().uuid(),
    createdAt: z.string(),
    days: z.number().int().min(1).max(21),
    startDate: z.string().optional(),
    destinations: z.array(destinationSchema).min(1),
    budget: z.object({
      amount: z.number().positive(),
      currency: currencySchema,
      flexibilityPct: z.number().min(0).max(50),
    }),
    travelers: z
      .object({
        count: z.number().int().min(1).max(12),
        ageBands: z.array(ageBandSchema).min(1),
      })
      .refine((t) => t.ageBands.length === t.count, {
        message: "ageBands length must match traveler count",
      }),
    pace: paceSchema,
    dietary: z.array(dietaryRestrictionSchema),
    notes: z.string().optional(),
  })
  .refine(
    (t) => t.destinations.reduce((acc, d) => acc + d.nights, 0) <= t.days,
    {
      message: "Sum of nights across destinations cannot exceed total days.",
      path: ["destinations"],
    },
  )
  .refine((t) => t.destinations.length <= t.days, {
    message: "You need at least one night per destination.",
    path: ["destinations"],
  });

export type TripInput = z.infer<typeof tripInputSchema>;

export const activitySchema = z.object({
  id: z.string(),
  startTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "startTime must be HH:MM"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "endTime must be HH:MM"),
  type: z.enum([
    "sight",
    "meal",
    "transport",
    "rest",
    "experience",
    "shopping",
  ]),
  title: z.string().min(1),
  description: z.string(),
  location: z.object({
    name: z.string(),
    address: z.string().optional(),
    lat: z.number().optional(),
    lng: z.number().optional(),
    placeId: z.string().optional(),
  }),
  estimatedCost: z.object({
    amount: z.number().min(0),
    currency: currencySchema,
  }),
  ageAppropriate: z.array(ageBandSchema),
  dietaryFlags: z.array(dietaryRestrictionSchema).optional(),
  bookingRequired: z.boolean(),
  notes: z.string().optional(),
});
export type Activity = z.infer<typeof activitySchema>;

export const itineraryDaySchema = z.object({
  dayNumber: z.number().int().min(1),
  date: z.string().optional(),
  destination: z.string(),
  summary: z.string(),
  activities: z.array(activitySchema),
});
export type ItineraryDay = z.infer<typeof itineraryDaySchema>;

export const itinerarySchema = z.object({
  tripId: z.string(),
  generatedAt: z.string(),
  totalEstimatedCost: z.object({
    amount: z.number().min(0),
    currency: currencySchema,
  }),
  days: z.array(itineraryDaySchema).min(1),
  warnings: z.array(z.string()),
});
export type Itinerary = z.infer<typeof itinerarySchema>;

// Helper: schema for a partial wizard draft (every field optional, no refinements).
// Used when serializing wizard progress into the URL.
export const tripDraftSchema = z.object({
  id: z.string().uuid().optional(),
  days: z.number().int().min(1).max(21).optional(),
  startDate: z.string().optional(),
  destinations: z.array(destinationSchema.partial({ arrivalDay: true, nights: true })).optional(),
  budget: z
    .object({
      amount: z.number().positive().optional(),
      currency: currencySchema.optional(),
      flexibilityPct: z.number().min(0).max(50).optional(),
    })
    .optional(),
  travelers: z
    .object({
      count: z.number().int().min(1).max(12).optional(),
      ageBands: z.array(ageBandSchema).optional(),
    })
    .optional(),
  pace: paceSchema.optional(),
  dietary: z.array(dietaryRestrictionSchema).optional(),
  notes: z.string().optional(),
});
export type TripDraft = z.infer<typeof tripDraftSchema>;
