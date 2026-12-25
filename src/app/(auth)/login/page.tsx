import type { Metadata } from "next";
import Link from "next/link";
import { logIn } from "../actions";
import { AuthForm } from "../auth-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <>
      <h1 className="display text-4xl">Log in</h1>
      <AuthForm
        action={logIn}
        submit="Log in"
        pendingLabel="Logging in..."
        fields={[
          { name: "email", label: "Email", type: "email", autoComplete: "email" },
          { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
        ]}
      />
      <p className="text-muted">
        Have an invite code?{" "}
        <Link href="/signup" className="inline-block py-3 font-semibold text-ink underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </>
  );
}
