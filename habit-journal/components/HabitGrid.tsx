"use client";

import { useState, useRef, useEffect } from "react";
import type { HabitWithEntries, Entry } from "@/lib/types";
import { HabitRow } from "./HabitRow";
import { NotesModal } from "./NotesModal";
import { AddHabitDialog } from "./AddHabitDialog";
import { shortDayLabel, isToday } from "@/lib/dates";

type ModalState =
  | { open: false }
  | {
      open: true;
      habit: HabitWithEntries;
      date: string;
      entry: Entry | undefined;
    };

export function HabitGrid({
  habits,
  dates,
}: {
  habits: HabitWithEntries[];
  dates: string[];
}) {
  const [modal, setModal] = useState<ModalState>({ open: false });
  const [addOpen, setAddOpen] = useState(false);
  const stripRef = useRef<HTMLDivElement>(null);

  // Scroll the day strip to today on mount
  useEffect(() => {
    if (stripRef.current) {
      stripRef.current.scrollLeft = stripRef.current.scrollWidth;
    }
  }, [habits.length]);

  function openNotes(
    habit: HabitWithEntries,
    date: string,
    entry: Entry | undefined,
  ) {
    setModal({ open: true, habit, date, entry });
  }

  return (
    <>
      {habits.length === 0 ? (
        <EmptyState onAdd={() => setAddOpen(true)} />
      ) : (
        <div className="bg-white rounded-3xl shadow-soft overflow-hidden">
          <div ref={stripRef} className="scroll-strip overflow-x-auto">
            <table className="w-full border-collapse">
              {/* Date header */}
              <thead>
                <tr>
                  <th
                    className="sticky left-0 z-10 bg-white text-left py-3 px-4 sm:px-5 border-b border-r border-cream-100 w-[140px] sm:w-[200px] min-w-[140px] sm:min-w-[200px]"
                  >
                    <span className="text-[10px] uppercase tracking-[0.18em] text-ink-500 font-medium">
                      Habit
                    </span>
                  </th>
                  {dates.map((d) => {
                    const { weekday, day } = shortDayLabel(d);
                    const today = isToday(d);
                    return (
                      <th
                        key={d}
                        className="border-b border-cream-100 py-2.5 px-0 w-11 sm:w-12 min-w-[44px] sm:min-w-[48px]"
                      >
                        <div className="flex flex-col items-center justify-center">
                          <span
                            className={`text-[9px] uppercase tracking-wider ${
                              today ? "text-ink-900 font-semibold" : "text-ink-300"
                            }`}
                          >
                            {weekday.slice(0, 1)}
                          </span>
                          <span
                            className={`text-xs mt-0.5 ${
                              today ? "text-ink-900 font-semibold" : "text-ink-500"
                            }`}
                          >
                            {day}
                          </span>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {habits.map((h) => (
                  <HabitRow
                    key={h.id}
                    habit={h}
                    dates={dates}
                    onLongPress={(date, entry) => openNotes(h, date, entry)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add habit button */}
      <div className="mt-6 flex justify-center">
        <button
          onClick={() => setAddOpen(true)}
          className="px-5 py-2.5 rounded-full bg-ink-900 text-cream-50 font-body text-sm font-medium hover:bg-ink-700 shadow-soft transition flex items-center gap-2"
        >
          <span className="text-lg leading-none">+</span> New habit
        </button>
      </div>

      {/* Tip */}
      {habits.length > 0 && (
        <p className="mt-6 text-center text-xs text-ink-300">
          Tap to mark · press &amp; hold for notes
        </p>
      )}

      {/* Modals */}
      {modal.open && (
        <NotesModal
          habit={modal.habit}
          date={modal.date}
          entry={modal.entry}
          onClose={() => setModal({ open: false })}
        />
      )}
      {addOpen && (
        <AddHabitDialog
          existingCount={habits.length}
          onClose={() => setAddOpen(false)}
        />
      )}
    </>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="bg-white rounded-3xl shadow-soft p-10 sm:p-16 text-center">
      <div className="text-5xl mb-4">🌱</div>
      <h2 className="font-display text-2xl text-ink-900 mb-2">
        Start with one habit
      </h2>
      <p className="text-ink-500 text-sm mb-6 max-w-xs mx-auto">
        Pick something small you want to do every day. You can add more later.
      </p>
      <button
        onClick={onAdd}
        className="px-5 py-2.5 rounded-full bg-ink-900 text-cream-50 font-body text-sm font-medium hover:bg-ink-700 transition"
      >
        + Add a habit
      </button>
    </div>
  );
}
