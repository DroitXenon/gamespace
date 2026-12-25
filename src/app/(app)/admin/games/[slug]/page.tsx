import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SettingSwitch } from "@/components/admin-controls";
import { AdminPage } from "@/components/admin-page";
import { findGame } from "@/games/registry";
import { requireAdmin } from "@/lib/auth";
import { isGameOpen } from "@/lib/settings";
import { setGameOpen } from "../../actions";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminGamePage({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();
  const game = findGame((await params).slug);
  if (!game) notFound();
  const [open, settings] = await Promise.all([isGameOpen(game.slug), game.Admin()]);
  return (
    <AdminPage title={game.name} back="/admin">
      <div className="divide-y divide-rule border-y border-rule">
        <SettingSwitch
          label="Open to members"
          hint="While it's closed, only you can go in."
          on={open}
          action={setGameOpen.bind(null, game.slug)}
        />
      </div>
      {settings}
    </AdminPage>
  );
}
