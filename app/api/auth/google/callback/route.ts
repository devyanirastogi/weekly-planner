import { NextRequest, NextResponse } from "next/server";
import { getTokensFromCode } from "@/lib/googleCalendar";

// Google sends the browser here after the user approves access.
// We swap the one-time `code` for real tokens and store them in
// httpOnly cookies. For v1 (single personal user, no database)
// this is the simplest thing that's still reasonably secure.
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  if (!code) {
    return NextResponse.redirect(new URL("/?error=no_code", req.url));
  }

  const tokens = await getTokensFromCode(code);
  const response = NextResponse.redirect(new URL("/", req.url));

  if (tokens.access_token) {
    response.cookies.set("google_access_token", tokens.access_token, {
      httpOnly: true,
      secure: true,
      maxAge: 60 * 55, // access tokens expire ~1hr; keep a little buffer
    });
  }
  if (tokens.refresh_token) {
    response.cookies.set("google_refresh_token", tokens.refresh_token, {
      httpOnly: true,
      secure: true,
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });
  }

  return response;
}
