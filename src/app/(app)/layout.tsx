import { SiteHeader } from "@/components/site-header";
import { requireMember } from "@/lib/auth";

// Depends on who is asking, so never prerender.
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const member = await requireMember();
  return (
    <>
      <SiteHeader name={member.displayName} />
      {children}
    </>
  );
}
