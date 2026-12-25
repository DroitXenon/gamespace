import { redirect } from "next/navigation";
import { getMember } from "@/lib/auth";

// Depends on who is asking, so never prerender.
export const dynamic = "force-dynamic";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  if (await getMember()) redirect("/");
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-8 px-5 py-12">
      <p className="text-xl font-bold">Gamespace</p>
      {children}
    </main>
  );
}
