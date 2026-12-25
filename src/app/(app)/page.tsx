import { GamePicker } from "@/components/game-picker";
import { games } from "@/games/registry";
import { isAdmin, requireMember } from "@/lib/auth";
import { isGameOpen } from "@/lib/settings";

export default async function HomePage() {
  const member = await requireMember();
  const [admin, open] = await Promise.all([
    isAdmin(),
    Promise.all(games.map((game) => isGameOpen(game.slug))),
  ]);
  const closed = games.filter((_, i) => !open[i]).map((game) => game.slug);
  return <GamePicker member={member} isAdmin={admin} closed={closed} />;
}
