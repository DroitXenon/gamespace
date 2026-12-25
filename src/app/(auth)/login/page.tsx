import type { Metadata } from "next";
import Link from "next/link";
import { listLoginChoices } from "@/lib/members";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage() {
  const members = isSupabaseConfigured ? await listLoginChoices() : [];
  return (
    <>
      <LoginForm members={members} />
      <p className="text-center text-muted">
        Have an invite code?{" "}
        <Link href="/signup" className="inline-block py-3 font-semibold text-ink underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </>
  );
}
