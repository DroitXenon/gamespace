import { GamePicker } from "@/components/game-picker";
import { requireMember } from "@/lib/auth";

export default async function HomePage() {
  return <GamePicker member={await requireMember()} />;
}
