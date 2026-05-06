"use client";

import { useState, useTransition } from "react";
import { HABIT_COLORS, nextColor } from "@/lib/colors";
import { createHabit } from "@/app/actions";

export function AddHabitDialog({
  existingCount,
  onClose,
}: {
  existingCount: number;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("✨");
  const [color, setColor] = useState(nextColor(existingCount));
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Give it a name");
      return;
    }
    setError("");

    const fd = new FormData();
    fd.set("name", name);
    fd.set("emoji", emoji);
    fd.set("color", color);

    startTransition(async () => {
      const res = await createHabit(fd);
      if (res?.error) {
        setError(res.error);
      } else {
        onClose();
      }
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-3 sm:px-6 animate-fade-in"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="absolute inset-0 bg-ink-900/30 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-pop overflow-hidden">
        <div className="h-1.5" style={{ background: color }} aria-hidden />
        <form onSubmit={handleSubmit} className="p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-2xl text-ink-900">New habit</h2>
            <button
              type="button"
              onClick={onClose}
              className="text-ink-300 hover:text-ink-700 transition text-xl leading-none p-1 -m-1"
              aria-label="Close"
            >
              ×
            </button>
          </div>

          <label className="block mb-4">
            <span className="text-[11px] uppercase tracking-[0.15em] text-ink-500">
              Name
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              placeholder="e.g. Read 20 minutes"
              className="mt-1.5 w-full px-3 py-2.5 rounded-xl bg-cream-50 border border-cream-200 focus:border-ink-300 focus:outline-none font-body text-sm text-ink-900 placeholder:text-ink-300"
            />
          </label>

          <label className="block mb-5">
            <span className="text-[11px] uppercase tracking-[0.15em] text-ink-500">
              Emoji
            </span>
            <input
              type="text"
              value={emoji}
              onChange={(e) =>
                setEmoji(Array.from(e.target.value).slice(-1).join(""))
              }
              maxLength={2}
              className="mt-1.5 w-16 px-3 py-2.5 rounded-xl bg-cream-50 border border-cream-200 focus:border-ink-300 focus:outline-none font-body text-xl text-center"
            />
          </label>

          <div className="mb-5">
            <span className="text-[11px] uppercase tracking-[0.15em] text-ink-500">
              Color
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {HABIT_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setColor(c.hex)}
                  className={`w-9 h-9 rounded-full transition-transform ${
                    color === c.hex ? "ring-2 ring-offset-2 ring-ink-900" : ""
                  }`}
                  style={{ background: c.hex }}
                  aria-label={c.name}
                />
              ))}
            </div>
          </div>

          {error && (
            <p className="text-sm text-rose-600 mb-3">{error}</p>
          )}

          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-sm text-ink-700 hover:bg-cream-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="px-4 py-2 rounded-full bg-ink-900 text-cream-50 text-sm font-medium hover:bg-ink-700 transition disabled:opacity-50"
            >
              {isPending ? "Adding…" : "Add habit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
