import Anthropic from "@anthropic-ai/sdk";
import {
  itinerarySchema,
  type Activity,
  type Itinerary,
  type ItineraryDay,
  type TripInput,
} from "../schemas";
import { buildRetryPrompt, buildSystemPrompt } from "./prompt";
import { itineraryJsonSchema } from "./tool";
import { mockItinerary, mockRegenerateDay, mockReplaceActivity } from "./mock";
import { log } from "../log";

const MODEL = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-6";
const MAX_TOKENS = 8000;
const MAX_RETRIES = 2;
const SPLIT_THRESHOLD_DAYS = 14;

function clientOrNull(): Anthropic | null {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  return new Anthropic({ apiKey: key });
}

interface ToolUseBlock {
  type: "tool_use";
  name: string;
  input: unknown;
}

function extractToolInput(message: Anthropic.Message): unknown | null {
  for (const block of message.content) {
    if (block.type === "tool_use") {
      const tu = block as unknown as ToolUseBlock;
      if (tu.name === "emit_itinerary") return tu.input;
    }
  }
  return null;
}

async function callOnce(
  client: Anthropic,
  systemPrompt: string,
  history: Anthropic.MessageParam[],
  signal?: AbortSignal,
): Promise<unknown | null> {
  const message = await client.messages.create(
    {
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: systemPrompt,
      tools: [
        {
          name: "emit_itinerary",
          description:
            "Emit the final itinerary as structured JSON. This is the only acceptable response format.",
          input_schema: itineraryJsonSchema as unknown as Anthropic.Tool.InputSchema,
        },
      ],
      tool_choice: { type: "tool", name: "emit_itinerary" },
      messages: history,
    },
    { signal },
  );
  return extractToolInput(message);
}

async function generateOnce(
  client: Anthropic,
  input: TripInput,
  signal?: AbortSignal,
): Promise<Itinerary> {
  const systemPrompt = buildSystemPrompt(input);
  const history: Anthropic.MessageParam[] = [
    {
      role: "user",
      content: `Plan this trip:\n${JSON.stringify(input, null, 2)}`,
    },
  ];

  let lastError = "no response";
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const raw = await callOnce(client, systemPrompt, history, signal);
    if (!raw) {
      lastError = "model did not call emit_itinerary";
    } else {
      const parsed = itinerarySchema.safeParse(raw);
      if (parsed.success) {
        return parsed.data;
      }
      lastError = parsed.error.issues
        .slice(0, 3)
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join("; ");
    }
    if (attempt < MAX_RETRIES) {
      log.warn("itinerary validation failed, retrying", { attempt, lastError });
      history.push({
        role: "assistant",
        content: [{ type: "text", text: "(invalid response)" }],
      });
      history.push({
        role: "user",
        content: buildRetryPrompt(lastError),
      });
    }
  }
  throw new Error(`LLM failed to produce a valid itinerary: ${lastError}`);
}

export async function generateItinerary(
  input: TripInput,
  signal?: AbortSignal,
): Promise<Itinerary> {
  const client = clientOrNull();
  if (!client) {
    log.info("anthropic key missing, using mock generator");
    return mockItinerary(input);
  }

  // §11.9 — long trips: split per destination span and stitch.
  if (input.days > SPLIT_THRESHOLD_DAYS && input.destinations.length > 1) {
    return generateSplit(client, input, signal);
  }
  return generateOnce(client, input, signal);
}

async function generateSplit(
  client: Anthropic,
  input: TripInput,
  signal?: AbortSignal,
): Promise<Itinerary> {
  const slices: Itinerary[] = [];
  let dayCursor = 1;
  for (const dest of input.destinations) {
    const sliceInput: TripInput = {
      ...input,
      days: dest.nights,
      destinations: [{ ...dest, arrivalDay: 1 }],
      budget: {
        ...input.budget,
        amount: Math.round(
          input.budget.amount * (dest.nights / input.days),
        ),
      },
    };
    const slice = await generateOnce(client, sliceInput, signal);
    // Renumber days into the global trip space.
    slice.days = slice.days.map((d) => ({
      ...d,
      dayNumber: dayCursor++,
    }));
    slices.push(slice);
  }
  const allDays: ItineraryDay[] = slices.flatMap((s) => s.days);
  const totalCost = allDays
    .flatMap((d) => d.activities)
    .reduce((acc, a) => acc + a.estimatedCost.amount, 0);
  const warnings = Array.from(new Set(slices.flatMap((s) => s.warnings)));
  return {
    tripId: input.id,
    generatedAt: new Date().toISOString(),
    totalEstimatedCost: { amount: totalCost, currency: input.budget.currency },
    days: allDays,
    warnings,
  };
}

export async function regenerateDay(
  input: TripInput,
  current: Itinerary,
  dayNumber: number,
  instruction: string | undefined,
  signal?: AbortSignal,
): Promise<ItineraryDay> {
  const client = clientOrNull();
  if (!client) return mockRegenerateDay(input, dayNumber);

  const systemPrompt = `${buildSystemPrompt(input)}\n\nYou will regenerate ONLY day ${dayNumber}, replacing it within the existing itinerary. Keep the same destination and constraints. ${instruction ? `User instruction: ${instruction}` : ""}`;

  const history: Anthropic.MessageParam[] = [
    {
      role: "user",
      content: `Existing itinerary:\n${JSON.stringify(current, null, 2)}\n\nReturn a complete new Itinerary where ONLY day ${dayNumber} is changed.`,
    },
  ];

  let lastError = "no response";
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const raw = await callOnce(client, systemPrompt, history, signal);
    if (raw) {
      const parsed = itinerarySchema.safeParse(raw);
      if (parsed.success) {
        const day = parsed.data.days.find((d) => d.dayNumber === dayNumber);
        if (day) return day;
        lastError = `returned itinerary missing day ${dayNumber}`;
      } else {
        lastError = parsed.error.issues
          .slice(0, 3)
          .map((i) => `${i.path.join(".")}: ${i.message}`)
          .join("; ");
      }
    }
    if (attempt < MAX_RETRIES) {
      history.push({ role: "assistant", content: [{ type: "text", text: "(invalid)" }] });
      history.push({ role: "user", content: buildRetryPrompt(lastError) });
    }
  }
  throw new Error(`LLM failed to regenerate day: ${lastError}`);
}

export async function replaceActivity(
  input: TripInput,
  current: Itinerary,
  dayNumber: number,
  activityId: string,
  instruction: string | undefined,
  signal?: AbortSignal,
): Promise<Activity> {
  const client = clientOrNull();
  const original = current.days
    .find((d) => d.dayNumber === dayNumber)
    ?.activities.find((a) => a.id === activityId);
  if (!original) throw new Error("activity not found");

  if (!client) return mockReplaceActivity(input, original);

  const systemPrompt = `${buildSystemPrompt(input)}\n\nYou will propose ONE replacement activity for the activity below, fitting the same time block, destination, and constraints. ${instruction ? `User instruction: ${instruction}` : ""}\n\nReturn the new activity by calling the emit_itinerary tool, but include a single-day itinerary containing only the replacement activity in days[0].activities[0]. Use dayNumber=${dayNumber}.`;

  const history: Anthropic.MessageParam[] = [
    {
      role: "user",
      content: `Activity to replace:\n${JSON.stringify(original, null, 2)}\n\nFull itinerary for context:\n${JSON.stringify(current, null, 2)}`,
    },
  ];

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const raw = await callOnce(client, systemPrompt, history, signal);
    if (raw) {
      const parsed = itinerarySchema.safeParse(raw);
      if (parsed.success) {
        const a = parsed.data.days[0]?.activities[0];
        if (a) return { ...a, id: a.id || activityId };
      }
    }
    if (attempt < MAX_RETRIES) {
      history.push({ role: "assistant", content: [{ type: "text", text: "(invalid)" }] });
      history.push({
        role: "user",
        content: buildRetryPrompt("could not parse a replacement activity"),
      });
    }
  }
  throw new Error("LLM failed to produce a replacement activity");
}
