"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { nextColor } from "@/lib/colors";

// ---------- HABITS ----------

export async function createHabit(formData: FormData) {
  const supabase = createClient();
  const name = String(formData.get("name") ?? "").trim();
  const emoji = String(formData.get("emoji") ?? "✨").trim() || "✨";
  const color = String(formData.get("color") ?? "").trim();

  if (!name) return { error: "Name is required" };

  const { count } = await supabase
    .from("habits")
    .select("*", { count: "exact", head: true })
    .eq("archived", false);

  const finalColor = color || nextColor(count ?? 0);

  const { error } = await supabase.from("habits").insert({
    name,
    emoji,
    color: finalColor,
    sort_order: count ?? 0,
  });

  if (error) return { error: error.message };
  revalidatePath("/");
  return { ok: true };
}

export async function archiveHabit(id: string) {
  const supabase = createClient();
  const { error } = await supabase
    .from("habits")
    .update({ archived: true })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/");
  return { ok: true };
}

export async function updateHabit(
  id: string,
  patch: { name?: string; emoji?: string; color?: string },
) {
  const supabase = createClient();
  const { error } = await supabase.from("habits").update(patch).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/");
  return { ok: true };
}

// ---------- ENTRIES ----------

// Toggle a (habit, date) entry on/off. If notes exist they are preserved.
export async function toggleEntry(habitId: string, date: string) {
  const supabase = createClient();

  const { data: existing } = await supabase
    .from("entries")
    .select("id, completed, notes")
    .eq("habit_id", habitId)
    .eq("date", date)
    .maybeSingle();

  if (!existing) {
    const { error } = await supabase
      .from("entries")
      .insert({ habit_id: habitId, date, completed: true });
    if (error) return { error: error.message };
  } else if (existing.completed) {
    // If toggled off but there are notes, keep the row with completed=false
    if (existing.notes && existing.notes.length > 0) {
      const { error } = await supabase
        .from("entries")
        .update({ completed: false })
        .eq("id", existing.id);
      if (error) return { error: error.message };
    } else {
      const { error } = await supabase
        .from("entries")
        .delete()
        .eq("id", existing.id);
      if (error) return { error: error.message };
    }
  } else {
    const { error } = await supabase
      .from("entries")
      .update({ completed: true })
      .eq("id", existing.id);
    if (error) return { error: error.message };
  }

  revalidatePath("/");
  return { ok: true };
}

export async function saveNotes(
  habitId: string,
  date: string,
  notes: string,
) {
  const supabase = createClient();
  const trimmed = notes.trim();

  const { data: existing } = await supabase
    .from("entries")
    .select("id, completed")
    .eq("habit_id", habitId)
    .eq("date", date)
    .maybeSingle();

  if (!existing) {
    if (!trimmed) return { ok: true };
    const { error } = await supabase.from("entries").insert({
      habit_id: habitId,
      date,
      completed: false,
      notes: trimmed,
    });
    if (error) return { error: error.message };
  } else {
    // If clearing notes on a non-completed row, just delete the row
    if (!trimmed && !existing.completed) {
      const { error } = await supabase
        .from("entries")
        .delete()
        .eq("id", existing.id);
      if (error) return { error: error.message };
    } else {
      const { error } = await supabase
        .from("entries")
        .update({ notes: trimmed || null })
        .eq("id", existing.id);
      if (error) return { error: error.message };
    }
  }

  revalidatePath("/");
  return { ok: true };
}
