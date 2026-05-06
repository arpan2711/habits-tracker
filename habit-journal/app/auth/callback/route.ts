import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/";

  if (code) {
    const supabase = createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // Verify the email matches the allowed one
      const { data: { user } } = await supabase.auth.getUser();
      const allowed = process.env.ALLOWED_EMAIL?.toLowerCase();
      if (allowed && user?.email?.toLowerCase() !== allowed) {
        await supabase.auth.signOut();
        return NextResponse.redirect(`${url.origin}/login?error=unauthorized`);
      }
      return NextResponse.redirect(`${url.origin}${next}`);
    }
  }

  return NextResponse.redirect(`${url.origin}/login?error=invalid_link`);
}
