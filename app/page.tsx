"use client";

// This is everything we'd see and click: 
// the task input boxes, 'build my week' button, and the resulting schedule.

import { useState } from "react";

type Task = { name: string; estimatedMinutes: number; deadline: string };
type Block = { title: string; start: string; end: string; reason: string };

function nextMonday() {
  const d = new Date();
  const day = d.getDay();
  const diff = (8 - day) % 7 || 7;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([
    { name: "", estimatedMinutes: 60, deadline: "" },
  ]);
  const [preferences, setPreferences] = useState(
    "Mornings for deep work. No tasks after 9pm. Keep Sunday mostly free."
  );
  const [blocks, setBlocks] = useState<Block[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateTask(i: number, field: keyof Task, value: string | number) {
    const next = [...tasks];
    // @ts-expect-error - field is a valid key of Task
    next[i][field] = value;
    setTasks(next);
  }

  function addTask() {
    setTasks([...tasks, { name: "", estimatedMinutes: 60, deadline: "" }]);
  }

  function removeTask(i: number) {
    setTasks(tasks.filter((_, idx) => idx !== i));
  }

  async function buildWeek() {
    setLoading(true);
    setError(null);
    setBlocks(null);
    try {
      const weekStart = nextMonday();
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);

      const res = await fetch("/api/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: tasks.filter((t) => t.name.trim()),
          preferences,
          weekStart: weekStart.toISOString(),
          weekEnd: weekEnd.toISOString(),
        }),
      });

      if (res.status === 401) {
        setError("Not connected to Google Calendar yet.");
        return;
      }
      if (!res.ok) {
        setError("Something went wrong building the schedule.");
        return;
      }
      const data = await res.json();
      setBlocks(data.blocks);
    } catch {
      setError("Network error - check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex-1 bg-ink text-parchment">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <header className="mb-14 border-b pb-8" style={{ borderColor: "var(--rule)" }}>
          <p className="font-mono text-xs tracking-[0.2em] uppercase text-brass mb-3">
            Weekly Planning · Vol. I
          </p>
          <h1 className="font-display text-5xl leading-tight mb-3">The Ledger</h1>
          <p className="text-parchment-dim max-w-lg">
            Hand your week its tasks and its limits. The ledger works out where
            everything actually fits, and writes it straight into your calendar.
          </p>
          <a
            href="/api/auth/google"
            className="inline-block mt-6 font-mono text-sm border border-brass text-brass px-4 py-2 hover:bg-brass hover:text-ink transition-colors"
          >
            Connect Google Calendar →
          </a>
        </header>

        <section className="mb-12">
          <h2 className="font-display text-2xl mb-1">Entries</h2>
          <p className="font-mono text-xs text-parchment-dim mb-5">
            what needs doing, how long it takes, when it&apos;s due
          </p>

          <div className="space-y-3">
            {tasks.map((task, i) => (
              <div
                key={i}
                className="grid grid-cols-[1fr_120px_160px_32px] gap-3 items-center ledger-rule pt-3"
              >
                <input
                  value={task.name}
                  onChange={(e) => updateTask(i, "name", e.target.value)}
                  placeholder="Task name"
                  className="bg-transparent border-b border-transparent focus:border-brass outline-none py-1 placeholder:text-parchment-dim/50"
                />
                <input
                  type="number"
                  value={task.estimatedMinutes}
                  onChange={(e) =>
                    updateTask(i, "estimatedMinutes", Number(e.target.value))
                  }
                  className="bg-transparent border-b border-transparent focus:border-brass outline-none py-1 font-mono text-sm"
                />
                <input
                  type="datetime-local"
                  value={task.deadline}
                  onChange={(e) => updateTask(i, "deadline", e.target.value)}
                  className="bg-transparent border-b border-transparent focus:border-brass outline-none py-1 font-mono text-sm text-parchment-dim"
                />
                <button
                  onClick={() => removeTask(i)}
                  className="text-rust hover:opacity-70 font-mono text-sm"
                  aria-label="Remove task"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={addTask}
            className="mt-4 font-mono text-sm text-brass hover:underline"
          >
            + add entry
          </button>
        </section>

        <section className="mb-12">
          <h2 className="font-display text-2xl mb-1">Margin Notes</h2>
          <p className="font-mono text-xs text-parchment-dim mb-3">
            preferences and constraints, in your own words
          </p>
          <textarea
            value={preferences}
            onChange={(e) => setPreferences(e.target.value)}
            rows={3}
            className="w-full bg-ink-soft border p-4 outline-none focus:border-brass font-sans text-sm"
            style={{ borderColor: "var(--rule)" }}
          />
        </section>

        <button
          onClick={buildWeek}
          disabled={loading}
          className="font-display text-lg bg-brass text-ink px-6 py-3 hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          {loading ? "Ruling the page…" : "Build my week"}
        </button>

        {error && <p className="mt-4 text-rust font-mono text-sm">{error}</p>}

        {blocks && (
          <section className="mt-16 grain">
            <h2
              className="font-display text-2xl mb-6 border-b pb-3"
              style={{ borderColor: "var(--rule)" }}
            >
              This Week&apos;s Page
            </h2>
            <div className="space-y-0">
              {blocks.map((b, i) => (
                <div key={i} className="grid grid-cols-[140px_1fr] gap-4 py-4 ledger-rule">
                  <div className="font-mono text-xs text-parchment-dim leading-relaxed">
                    {new Date(b.start).toLocaleString(undefined, {
                      weekday: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                    <br />→{" "}
                    {new Date(b.end).toLocaleString(undefined, {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                  <div>
                    <p className="font-display text-lg">{b.title}</p>
                    <p className="text-sage text-sm italic mt-1">— {b.reason}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
