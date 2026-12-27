import { NavLink, Page } from "@/components/motion";
import type { Metadata } from "next";
import { listLoginChoices } from "@/lib/members";
import { askedNight, withNight } from "@/lib/night-invite";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage(props: {
  searchParams: Promise<{ night?: string | string[] }>;
}) {
  const night = askedNight((await props.searchParams).night);
  const members = isSupabaseConfigured ? await listLoginChoices() : [];
  return (
    <Page as="div" className="flex flex-col gap-6">
      <LoginForm members={members} night={night} />
      <p data-glide="foot" className="text-center text-muted">
        Have an invite code?{" "}
        <NavLink
          href={withNight("/signup", night)}
          className="inline-block py-3 font-semibold text-ink underline underline-offset-4"
        >
          Create an account
        </NavLink>
      </p>
    </Page>
  );
}
