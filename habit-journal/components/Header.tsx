"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function Header() {
  const router = useRouter();

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <header className="flex items-end justify-between mb-8 sm:mb-10">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-ink-500 mb-1">
          {today}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-ink-900 leading-none">
          Habit Journal
        </h1>
      </div>
      <button
        onClick={signOut}
        className="text-xs text-ink-500 hover:text-ink-900 transition"
      >
        Sign out
      </button>
    </header>
  );
}
