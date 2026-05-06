import { createClient } from "@/lib/supabase/server";
import { lastNDates } from "@/lib/dates";
import { HabitGrid } from "@/components/HabitGrid";
import { Header } from "@/components/Header";
import type { Habit, Entry, HabitWithEntries } from "@/lib/types";

const DAYS_TO_SHOW = 30;

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = createClient();
  const dates = lastNDates(DAYS_TO_SHOW);
  const earliestDate = dates[0];

  const { data: habitsData } = await supabase
    .from("habits")
    .select("*")
    .eq("archived", false)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  const habits = (habitsData ?? []) as Habit[];

  let entries: Entry[] = [];
  if (habits.length > 0) {
    const { data: entriesData } = await supabase
      .from("entries")
      .select("*")
      .gte("date", earliestDate)
      .in(
        "habit_id",
        habits.map((h) => h.id),
      );
    entries = (entriesData ?? []) as Entry[];
  }

  // Group entries by habit & date
  const habitsWithEntries: HabitWithEntries[] = habits.map((h) => {
    const entriesByDate: Record<string, Entry> = {};
    for (const e of entries) {
      if (e.habit_id === h.id) entriesByDate[e.date] = e;
    }
    return { ...h, entriesByDate };
  });

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-24">
      <Header />
      <HabitGrid habits={habitsWithEntries} dates={dates} />
    </main>
  );
}
