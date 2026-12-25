import type { Metadata } from "next";
import { HeroList } from "@/games/three-kingdoms/hero-list";
import { SubPage } from "@/games/three-kingdoms/sub-page";
import { requireGame } from "@/lib/auth";

export const metadata: Metadata = { title: "三国杀 角色" };

export default async function KingdomsHeroesPage() {
  await requireGame("three-kingdoms");
  return (
    <SubPage title="角色">
      <HeroList />
    </SubPage>
  );
}
