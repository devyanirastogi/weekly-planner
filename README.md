# The Ledger — AI Weekly Planner

An AI-powered scheduling tool that turns a list of tasks, deadlines, and personal preferences into a realistic weekly calendar. It reads your existing Google Calendar to avoid conflicts, reasons through the week using an LLM, and writes the finished plan back as real events.

## Why I built this

Manually re-planning a week around shifting deadlines and existing commitments is repetitive and easy to get wrong. This project explores how far an LLM can be trusted to make scheduling decisions on its own — not just generate text, but produce structured, actionable output that plugs directly into a real tool people already use.

## Features

- Add tasks with estimated duration and deadlines
- Describe scheduling preferences in plain language (e.g. "mornings for deep work, nothing after 9pm")
- Reads existing Google Calendar events so the AI never double-books you
- Generates a full week's schedule with a short rationale for every placement
- Writes the finished schedule directly into Google Calendar as real events

## Tech stack

- **Next.js** (App Router) — frontend and backend in one codebase
- **Google Calendar API** — OAuth login, reading busy slots, creating events
- **LangChain + Gemini** — structures the scheduling prompt and enforces a strict JSON output shape
- **Tailwind CSS** — styling
- **TypeScript** throughout

## How it works

1. User submits tasks, deadlines, and preferences through the UI
2. The app fetches existing Google Calendar events for the target week
3. LangChain builds a prompt combining tasks, busy slots, and preferences, and sends it to Gemini with a schema that forces a structured response
4. The app writes each scheduled block back into the user's Google Calendar
