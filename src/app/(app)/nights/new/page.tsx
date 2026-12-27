import type { Metadata } from "next";
import { AdminPage } from "@/components/admin-page";
import { requireAdmin } from "@/lib/auth";
import { postNight } from "../admin-actions";
import { NightForm } from "../night-form";

export const metadata: Metadata = { title: "Plan a game night" };

export default async function NewNightPage() {
  await requireAdmin();
  return (
    <AdminPage title="Plan a game night" back="/nights">
      <NightForm action={postNight} submit="Post it" />
    </AdminPage>
  );
}
