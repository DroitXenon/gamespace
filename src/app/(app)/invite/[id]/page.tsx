import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin-page";
import { requireAdmin } from "@/lib/auth";
import { listNights, listPeople } from "@/lib/night-store";
import { clockIn, guestsOf } from "@/lib/nights";
import { changeNight } from "../admin-actions";
import { CancelNight } from "../cancel-night";
import { gameChoices } from "../game-tile";
import { savedPlaces } from "@/lib/settings";
import { NightForm } from "../night-form";

export const metadata: Metadata = { title: "Edit game night" };

export default async function EditNightPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const night = (await listNights(true)).find((one) => one.id === id);
  if (!night) notFound();
  const people = (await listPeople()).filter((person) => person.id !== admin.id);
  const { date, time } = clockIn(night.zone, new Date(night.startsAt));
  return (
    <AdminPage title="Edit game night" back="/invite">
      <NightForm
        action={changeNight.bind(null, id)}
        submit="Save"
        places={await savedPlaces()}
        games={gameChoices()}
        playing={night.games}
        people={people}
        invited={guestsOf(night).map((guest) => guest.id)}
        values={{
          date,
          time,
          zone: night.zone,
          place: night.place,
          address: night.address,
          note: night.note,
        }}
      />
      <CancelNight id={id} />
    </AdminPage>
  );
}
