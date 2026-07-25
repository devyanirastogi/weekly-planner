import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { z } from "zod";

// LangChain forces the LLM to reply in a strict shape (via zod) 
// instead of free-text, so the rest of the app can trust the output completely

const ScheduledBlock = z.object({
  title: z.string().describe("Short name of the task"),
  start: z.string().describe("ISO 8601 datetime, e.g. 2026-07-27T09:00:00"),
  end: z.string().describe("ISO 8601 datetime"),
  reason: z
    .string()
    .describe("One short sentence: why the AI put it here (shown as a margin note)"),
});

const SchedulePlan = z.object({
  blocks: z.array(ScheduledBlock),
});

export type ScheduledBlockT = z.infer<typeof ScheduledBlock>;

export type PlannerInput = {
  tasks: { name: string; estimatedMinutes: number; deadline?: string }[];
  preferences: string; // free text: "no work before 9am", "gym at 6pm daily", etc.
  busySlots: { summary: string; start?: string; end?: string }[];
  weekStart: string; // ISO date, Monday of the target week
  weekEnd: string;
};

export async function generateSchedule(input: PlannerInput) {
  const model = new ChatGoogleGenerativeAI({
    model: "gemini-2.5-flash",
    temperature: 0.3, // low temperature for consistent and sane scheduling
    apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
  });

  const structuredModel = model.withStructuredOutput(SchedulePlan);

  const prompt = `You are a scheduling assistant. Build a realistic weekly schedule.

Week range: ${input.weekStart} to ${input.weekEnd}

Tasks to schedule (must fit inside their estimated duration, respect deadlines):
${JSON.stringify(input.tasks, null, 2)}

Already-busy calendar slots (never schedule over these):
${JSON.stringify(input.busySlots, null, 2)}

User preferences (follow these strictly):
${input.preferences}

Rules:
- Never overlap with busy slots.
- Never schedule a task after its deadline.
- Leave short breaks between blocks (at least 10 minutes) where reasonable.
- Prefer working hours (roughly 8am-9pm) unless preferences say otherwise.
- Give each block a one-sentence "reason" explaining the placement, written like a short margin note in a planner (e.g. "Placed early - your energy note said mornings are best for writing").
`;

  const result = await structuredModel.invoke(prompt);
  return result.blocks;
}
