"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setErrorMsg("");

    // Pre-flight check against the allowed email
    const allowed = process.env.NEXT_PUBLIC_ALLOWED_EMAIL;
    if (allowed && email.trim().toLowerCase() !== allowed.toLowerCase()) {
      setStatus("error");
      setErrorMsg("This email isn't authorized.");
      return;
    }

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setStatus("error");
      setErrorMsg(error.message);
    } else {
      setStatus("sent");
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <div className="text-5xl mb-4">✦</div>
          <h1 className="font-display text-4xl font-medium text-ink-900 leading-none">
            Habit Journal
          </h1>
          <p className="font-body text-ink-500 mt-3 text-sm">
            A small space to track what matters.
          </p>
        </div>

        {status === "sent" ? (
          <div className="bg-white rounded-2xl shadow-soft p-6 text-center animate-fade-in">
            <div className="text-3xl mb-3">📬</div>
            <p className="font-display text-xl text-ink-900 mb-1">Check your email</p>
            <p className="text-sm text-ink-500">
              We sent a magic link to <span className="text-ink-700">{email}</span>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl bg-white shadow-soft border border-cream-200 focus:border-ink-300 focus:outline-none font-body text-ink-900 placeholder:text-ink-300"
            />
            <button
              type="submit"
              disabled={status === "sending"}
              className="w-full px-4 py-3 rounded-xl bg-ink-900 text-cream-50 font-body font-medium hover:bg-ink-700 transition disabled:opacity-50"
            >
              {status === "sending" ? "Sending…" : "Send magic link"}
            </button>
            {status === "error" && (
              <p className="text-sm text-rose-600 text-center pt-1">{errorMsg}</p>
            )}
          </form>
        )}
      </div>
    </main>
  );
}
