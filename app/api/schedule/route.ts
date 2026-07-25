import { NextRequest, NextResponse } from "next/server";
import { getBusySlots, createEvents } from "@/lib/googleCalendar";
import { generateSchedule } from "@/lib/scheduler";

export async function POST(req: NextRequest) {
  const accessToken = req.cookies.get("google_access_token")?.value;
  const refreshToken = req.cookies.get("google_refresh_token")?.value;

  if (!accessToken || !refreshToken) {
    return NextResponse.json({ error: "not_authenticated" }, { status: 401 });
  }

  const body = await req.json();
  const { tasks, preferences, weekStart, weekEnd } = body;

  // 1. See what's already on the calendar.
  const busySlots = await getBusySlots(accessToken, refreshToken, weekStart, weekEnd);

  // 2. Ask the AI to build a plan around it.
  const blocks = await generateSchedule({
    tasks,
    preferences,
    busySlots,
    weekStart,
    weekEnd,
  });

  // 3. Write the plan into the real Google Calendar.
  const created = await createEvents(
    accessToken,
    refreshToken,
    blocks.map((b) => ({ title: b.title, start: b.start, end: b.end, note: b.reason }))
  );

  return NextResponse.json({ blocks, created });
}
