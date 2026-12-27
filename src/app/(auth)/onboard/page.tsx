import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { NavLink, Page } from "@/components/motion";
import { listLoginChoices } from "@/lib/members";
import { askedNight, withNight } from "@/lib/night-invite";
import { onboardTicket } from "@/lib/onboard";
import { OnboardForm } from "./onboard-form";

export const metadata: Metadata = { title: "Set up your profile" };

/** After the starter PIN or the invite code. Nobody is logged in until they finish here. */
export default async function OnboardPage(props: {
  searchParams: Promise<{ night?: string | string[] }>;
}) {
  const night = askedNight((await props.searchParams).night);
  const login = withNight("/login", night);
  const ticket = await onboardTicket();
  if (!ticket) redirect(login);
  const member =
    ticket.kind === "starter"
      ? (await listLoginChoices()).find(({ id }) => id === ticket.memberId)
      : null;
  if (member === undefined) redirect(login);
  return (
    <Page as="div" className="flex flex-col gap-6">
      <h1 className="display text-center text-4xl">Set up your profile</h1>
      <OnboardForm name={member?.name ?? ""} avatarUrl={member?.avatarUrl ?? null} night={night} />
      <p className="text-center text-muted">
        {member ? "Not you?" : "Already have an account?"}{" "}
        <NavLink
          href={login}
          className="inline-block py-3 font-semibold text-ink underline underline-offset-4"
        >
          Log in
        </NavLink>
      </p>
    </Page>
  );
}
