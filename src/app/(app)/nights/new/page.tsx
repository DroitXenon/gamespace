import type { Metadata } from "next";
import { AdminPage } from "@/components/admin-page";
import { requireAdmin } from "@/lib/auth";
import { listPeople } from "@/lib/night-store";
import { postNight } from "../admin-actions";
import { gameChoices } from "../game-tile";
import { savedPlaces } from "@/lib/settings";
import { NightForm } from "../night-form";

export const metadata: Metadata = { title: "Plan a game night" };

export default async function NewNightPage() {
  const admin = await requireAdmin();
  const people = (await listPeople()).filter(({ id }) => id !== admin.id);
  return (
    <AdminPage title="Plan a game night" back="/nights">
      <NightForm
        places={await savedPlaces()}
        games={gameChoices()}
        people={people}
        action={postNight}
        submit="Post it"
      />
    </AdminPage>
  );
}
