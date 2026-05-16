// JSON-schema description of the Itinerary, used as Anthropic tool input_schema.
// Keep in sync with `lib/schemas.ts` (Itinerary).

export const itineraryJsonSchema = {
  type: "object",
  required: ["tripId", "generatedAt", "totalEstimatedCost", "days", "warnings"],
  properties: {
    tripId: { type: "string" },
    generatedAt: { type: "string" },
    totalEstimatedCost: {
      type: "object",
      required: ["amount", "currency"],
      properties: {
        amount: { type: "number" },
        currency: { type: "string" },
      },
    },
    days: {
      type: "array",
      minItems: 1,
      items: {
        type: "object",
        required: ["dayNumber", "destination", "summary", "activities"],
        properties: {
          dayNumber: { type: "integer", minimum: 1 },
          date: { type: "string" },
          destination: { type: "string" },
          summary: { type: "string" },
          activities: {
            type: "array",
            items: {
              type: "object",
              required: [
                "id",
                "startTime",
                "endTime",
                "type",
                "title",
                "description",
                "location",
                "estimatedCost",
                "ageAppropriate",
                "bookingRequired",
              ],
              properties: {
                id: { type: "string" },
                startTime: { type: "string", pattern: "^[0-9]{2}:[0-9]{2}$" },
                endTime: { type: "string", pattern: "^[0-9]{2}:[0-9]{2}$" },
                type: {
                  type: "string",
                  enum: [
                    "sight",
                    "meal",
                    "transport",
                    "rest",
                    "experience",
                    "shopping",
                  ],
                },
                title: { type: "string" },
                description: { type: "string" },
                location: {
                  type: "object",
                  required: ["name"],
                  properties: {
                    name: { type: "string" },
                    address: { type: "string" },
                    lat: { type: "number" },
                    lng: { type: "number" },
                    placeId: { type: "string" },
                  },
                },
                estimatedCost: {
                  type: "object",
                  required: ["amount", "currency"],
                  properties: {
                    amount: { type: "number", minimum: 0 },
                    currency: { type: "string" },
                  },
                },
                ageAppropriate: {
                  type: "array",
                  items: {
                    type: "string",
                    enum: ["child", "teen", "young_adult", "adult", "senior"],
                  },
                },
                dietaryFlags: {
                  type: "array",
                  items: {
                    type: "string",
                    enum: [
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
                    ],
                  },
                },
                bookingRequired: { type: "boolean" },
                notes: { type: "string" },
              },
            },
          },
        },
      },
    },
    warnings: { type: "array", items: { type: "string" } },
  },
} as const;
