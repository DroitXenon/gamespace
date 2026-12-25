import type { Metadata } from "next";
import Link from "next/link";
import { signUp } from "../actions";
import { AuthForm } from "../auth-form";

export const metadata: Metadata = { title: "Create an account" };

export default function SignupPage() {
  return (
    <>
      <h1 className="display text-4xl">Create an account</h1>
      <AuthForm
        action={signUp}
        submit="Create account"
        pendingLabel="Creating account..."
        fields={[
          { name: "displayName", label: "Name", autoComplete: "nickname", maxLength: 30, hint: "What your friends will see." },
          { name: "email", label: "Email", type: "email", autoComplete: "email" },
          { name: "password", label: "Password", type: "password", autoComplete: "new-password", minLength: 8, hint: "At least 8 characters." },
          { name: "invite", label: "Invite code", autoComplete: "off", autoCapitalize: "none" },
        ]}
      />
      <p className="text-muted">
        Already have an account?{" "}
        <Link href="/login" className="inline-block py-3 font-semibold text-ink underline underline-offset-4">
          Log in
        </Link>
      </p>
    </>
  );
}
