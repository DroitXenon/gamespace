import { Page } from "@/components/motion";
import type { Metadata } from "next";
import { BackLink } from "@/components/back-link";
import { ActionForm, Field, PinField } from "@/components/form";
import { requireMember } from "@/lib/auth";
import { changeName, changePin } from "./actions";
import { DeleteProfile } from "./delete-profile";
import { PictureForm } from "./picture-form";

export const metadata: Metadata = { title: "Your page" };

export default async function MePage() {
  const member = await requireMember();
  return (
    <Page className="gutter mx-auto flex w-full max-w-md flex-1 flex-col gap-10 pt-3 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <BackLink href="/" className="-mb-4" />
      <div className="flex flex-col items-start gap-6">
        <h1 className="display text-4xl">Your page</h1>
        <PictureForm name={member.displayName} url={member.avatarUrl} />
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
        <ActionForm action={changePin} submit="Change PIN" pendingLabel="Changing...">
          <PinField name="currentPin" label="Current PIN" autoComplete="current-password" />
          <PinField name="newPin" label="New PIN" hint="6 digits." />
        </ActionForm>
      </section>
      <section className="flex flex-col gap-5">
        <h2 className="text-2xl font-bold">Delete profile</h2>
        <DeleteProfile />
      </section>
    </Page>
  );
}
