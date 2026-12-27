import type { Metadata } from "next";
import { SettingSwitch } from "@/components/admin-controls";
import { AdminLink, AdminPage, adminRows, AdminSection } from "@/components/admin-page";
import { Avatar } from "@/components/avatar";
import { ActionForm, Field } from "@/components/form";
import { games } from "@/games/registry";
import { requireAdmin } from "@/lib/auth";
import { listLoginChoices } from "@/lib/members";
import { STARTER } from "@/lib/pin";
import { inviteCode, isGameOpen, signupsOpen } from "@/lib/settings";
import { addMember, setInviteCode, setSignups } from "./actions";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminHomePage() {
  const admin = await requireAdmin();
  const [members, open, signups, code] = await Promise.all([
    listLoginChoices(),
    Promise.all(games.map((game) => isGameOpen(game.slug))),
    signupsOpen(),
    inviteCode(),
  ]);
  return (
    <AdminPage title="Admin" back="/">
      <AdminSection title="Games">
        <ul className={adminRows}>
          {games.map((game, i) => (
            <li key={game.slug}>
              <AdminLink href={`/admin/games/${game.slug}`} note={open[i] ? "Open" : "Closed"}>
                <span className="min-w-0">{game.name}</span>
              </AdminLink>
            </li>
          ))}
        </ul>
      </AdminSection>
      <AdminSection title="Members">
        <ul className={adminRows}>
          {members.map((member) => (
            <li key={member.id}>
              <AdminLink
                href={`/admin/members/${member.id}`}
                note={member.id === admin.id ? "You" : undefined}
              >
                <Avatar name={member.name} url={member.avatarUrl} className="size-11 text-lg" />
                <span className="min-w-0 truncate">{member.name}</span>
              </AdminLink>
            </li>
          ))}
        </ul>
        <div className="mt-6">
          <ActionForm action={addMember} submit="Create account" pendingLabel="Creating...">
            <Field
              name="displayName"
              label="New member's name"
              autoComplete="off"
              maxLength={30}
              hint={`They log in with ${STARTER}, then choose their own PIN.`}
            />
          </ActionForm>
        </div>
      </AdminSection>
      <AdminSection title="New accounts">
        <div className={`${adminRows} mb-6`}>
          <SettingSwitch
            label="Let people sign up"
            hint="They also need the invite code."
            on={signups}
            action={setSignups}
          />
        </div>
        <ActionForm action={setInviteCode} submit="Save code" pendingLabel="Saving...">
          <Field
            key={code}
            name="inviteCode"
            label="Invite code"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            minLength={6}
            maxLength={60}
            defaultValue={code}
            hint="Friends type this exactly, capitals included."
          />
        </ActionForm>
      </AdminSection>
    </AdminPage>
  );
}
