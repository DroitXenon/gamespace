import { NavLink, PageTransition } from "@/components/motion";
import type { Metadata } from "next";
import { listLoginChoices } from "@/lib/members";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage() {
  const members = isSupabaseConfigured ? await listLoginChoices() : [];
  return (
    <PageTransition>
      <LoginForm members={members} />
      <p className="text-center text-muted">
        Have an invite code?{" "}
        <NavLink
          href="/signup"
          className="inline-block py-3 font-semibold text-ink underline underline-offset-4"
        >
          Create an account
        </NavLink>
      </p>
    </PageTransition>
  );
}
