"use client";

import { useRef, useState, useTransition } from "react";
import type { Entry } from "@/lib/types";
import { toggleEntry } from "@/app/actions";
import { isToday } from "@/lib/dates";

const HOLD_MS = 450;

export function DayMarker({
  habitId,
  date,
  color,
  entry,
  onLongPress,
}: {
  habitId: string;
  date: string;
  color: string;
  entry: Entry | undefined;
  onLongPress: () => void;
}) {
  const [isHolding, setIsHolding] = useState(false);
  const [, startTransition] = useTransition();
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heldFired = useRef(false);

  const completed = !!entry?.completed;
  const hasNotes = !!entry?.notes && entry.notes.length > 0;
  const today = isToday(date);

  function clearHoldTimer() {
    if (holdTimer.current) {
      clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
    setIsHolding(false);
  }

  function handlePointerDown(e: React.PointerEvent) {
    // Only respond to primary button or touch
    if (e.pointerType === "mouse" && e.button !== 0) return;
    heldFired.current = false;
    setIsHolding(true);
    holdTimer.current = setTimeout(() => {
      heldFired.current = true;
      setIsHolding(false);
      // Haptic feedback on mobile
      if ("vibrate" in navigator) navigator.vibrate?.(15);
      onLongPress();
    }, HOLD_MS);
  }

  function handlePointerUp() {
    const wasHeld = heldFired.current;
    clearHoldTimer();
    if (!wasHeld) {
      // Treat as a tap → toggle
      startTransition(() => {
        toggleEntry(habitId, date);
      });
    }
  }

  function handlePointerLeave() {
    clearHoldTimer();
  }

  function handleContextMenu(e: React.MouseEvent) {
    // Prevent the right-click context menu (and iOS callout) from interfering
    e.preventDefault();
  }

  return (
    <button
      type="button"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      onContextMenu={handleContextMenu}
      aria-label={`${date}${completed ? ", completed" : ""}${
        hasNotes ? ", has notes" : ""
      }. Tap to toggle, hold for notes.`}
      className={`no-touch-callout relative inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full transition-transform ${
        isHolding ? "animate-pulse-hold" : "active:scale-90"
      }`}
    >
      <span
        className="block rounded-full transition-all"
        style={{
          width: completed ? 28 : 22,
          height: completed ? 28 : 22,
          background: completed ? color : "transparent",
          border: completed
            ? `2px solid ${color}`
            : `1.5px solid ${today ? "rgba(31,27,22,0.35)" : "rgba(31,27,22,0.12)"}`,
        }}
      />
      {hasNotes && (
        <span
          className="absolute bottom-0.5 right-0.5 block w-1.5 h-1.5 rounded-full"
          style={{ background: completed ? "rgba(255,255,255,0.95)" : color }}
          aria-hidden
        />
      )}
    </button>
  );
}
