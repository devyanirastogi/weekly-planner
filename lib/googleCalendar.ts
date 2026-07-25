import { google } from "googleapis";

// For interaction with Google's servers

const SCOPES = [
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/calendar.readonly",
];

export function getOAuthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
}

// Step 1: URL for Google login 
export function getAuthUrl() {
  const client = getOAuthClient();
  return client.generateAuthUrl({
    access_type: "offline", // gives us a refresh_token, not just a short-lived one
    prompt: "consent",
    scope: SCOPES,
  });
}

// Step 2: Swap code for tokens
export async function getTokensFromCode(code: string) {
  const client = getOAuthClient();
  const { tokens } = await client.getToken(code);
  return tokens;
}

function getCalendarClient(accessToken: string, refreshToken?: string) {
  const client = getOAuthClient();
  client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
  });
  return google.calendar({ version: "v3", auth: client });
}

// Pulls existing events for the week 
export async function getBusySlots(
  accessToken: string,
  refreshToken: string,
  timeMin: string,
  timeMax: string
) {
  const calendar = getCalendarClient(accessToken, refreshToken);
  const res = await calendar.events.list({
    calendarId: "primary",
    timeMin,
    timeMax,
    singleEvents: true,
    orderBy: "startTime",
  });

  return (res.data.items || []).map((e) => ({
    summary: e.summary || "(busy)",
    start: e.start?.dateTime || e.start?.date || undefined,
    end: e.end?.dateTime || e.end?.date || undefined,
  }));
}

// Writes the resulting schedule into user's calendar
export async function createEvents(
  accessToken: string,
  refreshToken: string,
  events: { title: string; start: string; end: string; note?: string }[]
) {
  const calendar = getCalendarClient(accessToken, refreshToken);

  const created = [];
  for (const ev of events) {
    const res = await calendar.events.insert({
      calendarId: "primary",
      requestBody: {
        summary: ev.title,
        description: ev.note ? `Scheduled by AI Planner: ${ev.note}` : undefined,
        start: { dateTime: ev.start },
        end: { dateTime: ev.end },
        colorId: "5", // banana yellow
      },
    });
    created.push(res.data);
  }
  return created;
}
