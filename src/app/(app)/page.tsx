import { GamePicker } from "@/components/game-picker";
import { games } from "@/games/registry";
import { isAdmin, requireMember } from "@/lib/auth";
import { listNights } from "@/lib/night-store";
import { countUnread } from "@/lib/notification-store";
import { isGameOpen } from "@/lib/settings";

export default async function HomePage() {
  const member = await requireMember();
  const admin = await isAdmin();
  const [open, [night], unread] = await Promise.all([
    Promise.all(games.map((game) => isGameOpen(game.slug))),
    listNights(admin),
    admin ? countUnread(member.id) : 0,
  ]);
  const closed = games.filter((_, i) => !open[i]).map((game) => game.slug);
  return (
    <GamePicker member={member} isAdmin={admin} closed={closed} night={night} unread={unread} />
  );
}
