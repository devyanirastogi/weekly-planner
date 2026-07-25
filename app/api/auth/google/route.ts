import { NextResponse } from "next/server";
import { getAuthUrl } from "@/lib/googleCalendar";

// Visiting this URL redirects the user to Google's login/consent screen.
export async function GET() {
  const url = getAuthUrl();
  return NextResponse.redirect(url);
}
