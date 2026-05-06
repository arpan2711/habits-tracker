"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import type { HabitWithEntries, Entry } from "@/lib/types";
import { saveNotes } from "@/app/actions";

export function NotesModal({
  habit,
  date,
  entry,
  onClose,
}: {
  habit: HabitWithEntries;
  date: string;
  entry: Entry | undefined;
  onClose: () => void;
}) {
  const [text, setText] = useState(entry?.notes ?? "");
  const [isPending, startTransition] = useTransition();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // Focus the textarea on open, but don't autoselect (so cursor goes to end)
    const t = setTimeout(() => {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    }, 50);
    return () => clearTimeout(t);
  }, []);

  // Close on escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSave();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  function handleSave() {
    startTransition(async () => {
      await saveNotes(habit.id, date, text);
      onClose();
    });
  }

  const dateLabel = (() => {
    const [y, m, d] = date.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  })();

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-3 sm:px-6 animate-fade-in"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-ink-900/30 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="relative w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-pop overflow-hidden">
        <div
          className="h-1.5"
          style={{ background: habit.color }}
          aria-hidden
        />

        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">{habit.emoji}</span>
                <span className="font-display text-xl text-ink-900 truncate">
                  {habit.name}
                </span>
              </div>
              <p className="text-xs text-ink-500">{dateLabel}</p>
            </div>
            <button
              onClick={onClose}
              className="text-ink-300 hover:text-ink-700 transition text-xl leading-none p-1 -m-1"
              aria-label="Close"
            >
              ×
            </button>
          </div>

          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What happened today?"
            rows={5}
            className="w-full px-3 py-2.5 rounded-xl bg-cream-50 border border-cream-200 focus:border-ink-300 focus:outline-none font-body text-sm text-ink-900 placeholder:text-ink-300 resize-none"
          />

          <div className="flex items-center justify-between mt-4">
            <span className="text-[11px] text-ink-300 hidden sm:block">
              {navigator.platform?.includes?.("Mac") ? "⌘" : "Ctrl"} + Enter to save
            </span>
            <div className="flex gap-2 ml-auto">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-full text-sm text-ink-700 hover:bg-cream-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isPending}
                className="px-4 py-2 rounded-full bg-ink-900 text-cream-50 text-sm font-medium hover:bg-ink-700 transition disabled:opacity-50"
              >
                {isPending ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
