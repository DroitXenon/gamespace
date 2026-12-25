import { LangProvider } from "@/components/language";
import { SiteHeader } from "@/components/site-header";
import { requireMember } from "@/lib/auth";
import { getLang } from "@/lib/lang";

// Depends on who is asking, so never prerender.
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const member = await requireMember();
  return (
    <LangProvider lang={await getLang()}>
      <SiteHeader name={member.displayName} />
      {children}
    </LangProvider>
  );
}
