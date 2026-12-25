import { GamePicker } from "@/components/game-picker";
import { requireMember } from "@/lib/auth";

export default async function HomePage() {
  await requireMember();
  return <GamePicker />;
}
