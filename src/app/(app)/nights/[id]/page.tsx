import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin-page";
import { requireAdmin } from "@/lib/auth";
import { listNights } from "@/lib/night-store";
import { clockIn } from "@/lib/nights";
import { changeNight } from "../admin-actions";
import { CancelNight } from "../cancel-night";
import { NightForm } from "../night-form";

export const metadata: Metadata = { title: "Edit game night" };

export default async function EditNightPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const night = (await listNights()).find((one) => one.id === id);
  if (!night) notFound();
  const { date, time } = clockIn(night.zone, new Date(night.startsAt));
  return (
    <AdminPage title="Edit game night" back="/nights">
      <NightForm
        action={changeNight.bind(null, id)}
        submit="Save"
        values={{ date, time, zone: night.zone, place: night.place, note: night.note }}
      />
      <CancelNight id={id} />
    </AdminPage>
  );
}
