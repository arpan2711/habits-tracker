// Database types — mirror the schema exactly.
// If you add a column in SQL, add it here too.

export type Habit = {
  id: string;
  name: string;
  emoji: string;
  color: string;        // hex like '#F58A6E'
  sort_order: number;
  created_at: string;   // 'YYYY-MM-DD'
  archived: boolean;
};

export type Entry = {
  id: string;
  habit_id: string;
  date: string;         // 'YYYY-MM-DD'
  completed: boolean;
  notes: string | null;
  updated_at: string;   // ISO timestamp
};

// Convenience: a habit with its recent entries keyed by date.
export type HabitWithEntries = Habit & {
  entriesByDate: Record<string, Entry>;
};
