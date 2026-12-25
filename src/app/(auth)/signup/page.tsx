import { NavLink, Page } from "@/components/motion";
import type { Metadata } from "next";
import { ActionForm, Field, PinField } from "@/components/form";
import { signUp } from "../actions";

export const metadata: Metadata = { title: "Create an account" };

export default function SignupPage() {
  return (
    <Page as="div" className="flex flex-col gap-6">
      <h1 className="display text-center text-4xl">Create an account</h1>
      <ActionForm action={signUp} submit="Create account" pendingLabel="Creating account...">
        <Field
          name="displayName"
          label="Name"
          autoComplete="nickname"
          maxLength={30}
          hint="What your friends will see."
        />
        <PinField name="pin" label="6-digit PIN" hint="You'll enter this each time you log in." />
        <Field name="invite" label="Invite code" autoComplete="off" autoCapitalize="none" />
      </ActionForm>
      <p className="text-center text-muted">
        Already have an account?{" "}
        <NavLink
          href="/login"
          className="inline-block py-3 font-semibold text-ink underline underline-offset-4"
        >
          Log in
        </NavLink>
      </p>
    </Page>
  );
}
