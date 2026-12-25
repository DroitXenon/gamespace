import { NavLink, Page } from "@/components/motion";
import type { Metadata } from "next";
import { listLoginChoices } from "@/lib/members";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage() {
  const members = isSupabaseConfigured ? await listLoginChoices() : [];
  return (
    <Page as="div" className="flex flex-col gap-6">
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
    </Page>
  );
}
