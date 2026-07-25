import { NextRequest, NextResponse } from "next/server";
import { getBusySlots } from "@/lib/googleCalendar";

export async function GET(req: NextRequest) {
  const accessToken = req.cookies.get("google_access_token")?.value;
  const refreshToken = req.cookies.get("google_refresh_token")?.value;

  if (!accessToken || !refreshToken) {
    return NextResponse.json({ error: "not_authenticated" }, { status: 401 });
  }

  const timeMin = req.nextUrl.searchParams.get("timeMin");
  const timeMax = req.nextUrl.searchParams.get("timeMax");
  if (!timeMin || !timeMax) {
    return NextResponse.json({ error: "missing_range" }, { status: 400 });
  }

  const slots = await getBusySlots(accessToken, refreshToken, timeMin, timeMax);
  return NextResponse.json({ slots });
}
