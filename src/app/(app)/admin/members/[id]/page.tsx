import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DangerButton } from "@/components/admin-controls";
import { AdminLink, AdminPage, adminRows, AdminSection } from "@/components/admin-page";
import { ActionForm, Field, PinField } from "@/components/form";
import { PictureForm } from "@/components/picture-form";
import { requireAdmin } from "@/lib/auth";
import { listLoginChoices } from "@/lib/members";
import { FIXED_PIN, hasFixedPin } from "@/lib/pin";
import {
  deleteMember,
  removeMemberPicture,
  renameMember,
  resetPin,
  saveMemberPicture,
} from "../../actions";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminMemberPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const member = (await listLoginChoices()).find((choice) => choice.id === id);
  if (!member) notFound();
  if (id === admin.id) {
    return (
      <AdminPage title={member.name} back="/admin">
        <div className="border-y border-rule">
          <AdminLink href="/me">Change your own name, PIN or picture</AdminLink>
        </div>
      </AdminPage>
    );
  }
  return (
    <AdminPage title={member.name} back="/admin">
      <AdminSection title="Picture">
        <div className="mt-4">
          <PictureForm
            name={member.name}
            url={member.avatarUrl}
            save={saveMemberPicture.bind(null, id)}
          />
        </div>
      </AdminSection>
      <AdminSection title="Name">
        <div className="mt-4">
          <ActionForm
            action={renameMember.bind(null, id)}
            submit="Save name"
            pendingLabel="Saving..."
          >
            <Field
              name="displayName"
              label="Name"
              autoComplete="off"
              maxLength={30}
              defaultValue={member.name}
              hint="They pick this name when they log in."
            />
          </ActionForm>
        </div>
      </AdminSection>
      {hasFixedPin(id) ? (
        <AdminSection title="PIN" note={FIXED_PIN} />
      ) : (
        <AdminSection title="PIN" note="For when they forget it. You can't see the old one.">
          <div className="mt-4">
            <ActionForm action={resetPin.bind(null, id)} submit="Set PIN" pendingLabel="Setting...">
              <PinField name="newPin" label="New PIN" hint="6 digits. With 000000 they choose their own when they log in." />
            </ActionForm>
          </div>
        </AdminSection>
      )}
      <AdminSection title="Remove">
        <div className={`${adminRows} [&>*]:py-4`}>
          {member.avatarUrl && (
            <div className="flex flex-col gap-2">
              <DangerButton
                question={`Remove ${member.name}'s picture?`}
                action={removeMemberPicture.bind(null, id)}
              >
                Remove picture
              </DangerButton>
            </div>
          )}
          <div className="flex flex-col gap-2">
            <DangerButton
              question={`Delete ${member.name}'s account? This also deletes their Smash main, votes, guides and combos, and their Clocktower notebooks. You can't undo it.`}
              leadsBack
              action={deleteMember.bind(null, id)}
            >
              Delete account
            </DangerButton>
          </div>
        </div>
      </AdminSection>
    </AdminPage>
  );
}
