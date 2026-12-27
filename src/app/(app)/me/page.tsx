import { Page } from "@/components/motion";
import type { Metadata } from "next";
import { ActionForm, Field, PinField } from "@/components/form";
import { PictureForm } from "@/components/picture-form";
import { requireMember } from "@/lib/auth";
import { hasFixedPin } from "@/lib/pin";
import { changeName, changePin, removePicture, savePicture } from "./actions";
import { DeleteProfile } from "./delete-profile";
import { ProfileBack } from "./profile-back";

export const metadata: Metadata = { title: "Your page" };

export default async function MePage() {
  const member = await requireMember();
  return (
    <Page className="gutter mx-auto flex w-full max-w-md flex-1 flex-col gap-10 pt-3 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <ProfileBack />
      <div className="flex flex-col items-start gap-6">
        <h1 className="display text-4xl">Your page</h1>
        <PictureForm
          name={member.displayName}
          url={member.avatarUrl}
          save={savePicture}
          remove={removePicture}
        />
      </div>
      <section className="flex flex-col gap-5">
        <h2 className="text-2xl font-bold">Name</h2>
        <ActionForm action={changeName} submit="Save name" pendingLabel="Saving...">
          <Field
            name="displayName"
            label="Name"
            autoComplete="nickname"
            maxLength={30}
            defaultValue={member.displayName}
            hint="You pick this name when you log in."
          />
        </ActionForm>
      </section>
      <section className="flex flex-col gap-5">
        <h2 className="text-2xl font-bold">PIN</h2>
        {hasFixedPin(member.id) ? (
          <p className="text-muted">This is the test account.</p>
        ) : (
          <ActionForm action={changePin} submit="Change PIN" pendingLabel="Changing...">
            <PinField name="currentPin" label="Current PIN" autoComplete="current-password" />
            <PinField name="newPin" label="New PIN" hint="6 digits." />
          </ActionForm>
        )}
      </section>
      <section className="flex flex-col gap-5">
        <h2 className="text-2xl font-bold">Delete profile</h2>
        <DeleteProfile />
      </section>
    </Page>
  );
}
