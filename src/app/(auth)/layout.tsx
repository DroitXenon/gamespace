import { redirect } from "next/navigation";
import { getMember } from "@/lib/auth";

// Depends on who is asking, so never prerender.
export const dynamic = "force-dynamic";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  if (await getMember()) redirect("/");
  return (
    <main className="gutter mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
      <p data-brand data-glide="brand" className="display self-center text-lg">Gamespace</p>
      {children}
    </main>
  );
}
