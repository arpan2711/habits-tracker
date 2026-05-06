"use client";

import type { HabitWithEntries, Entry } from "@/lib/types";
import { DayMarker } from "./DayMarker";

export function HabitRow({
  habit,
  dates,
  onLongPress,
}: {
  habit: HabitWithEntries;
  dates: string[];
  onLongPress: (date: string, entry: Entry | undefined) => void;
}) {
  return (
    <tr className="border-b border-cream-100 last:border-b-0">
      <td className="sticky left-0 z-10 bg-white py-3 px-4 sm:px-5 border-r border-cream-100 w-[140px] sm:w-[200px] min-w-[140px] sm:min-w-[200px]">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <span
            className="text-lg sm:text-xl shrink-0"
            aria-hidden
          >
            {habit.emoji}
          </span>
          <span className="font-body text-sm sm:text-[15px] text-ink-900 truncate">
            {habit.name}
          </span>
        </div>
      </td>
      {dates.map((d) => {
        const entry = habit.entriesByDate[d];
        return (
          <td
            key={d}
            className="w-11 sm:w-12 min-w-[44px] sm:min-w-[48px] p-0 text-center align-middle"
          >
            <DayMarker
              habitId={habit.id}
              date={d}
              color={habit.color}
              entry={entry}
              onLongPress={() => onLongPress(d, entry)}
            />
          </td>
        );
      })}
    </tr>
  );
}
