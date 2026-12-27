"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { playable } from "@/games/playable";
import { requireAdmin } from "@/lib/auth";
import type { FormState } from "@/lib/form-state";
import { deleteNight, listPeople, saveNight } from "@/lib/night-store";
import { parseGuests, parseNight } from "@/lib/nights";

// Every action here checks requireAdmin() itself: a browser can call any of them directly.

const SLUGS = playable.map(({ slug }) => slug);
const NO_GUESTS = { error: "Choose at least one person to invite." };

export async function postNight(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const { night, error } = parseNight(form, new Date(), SLUGS);
  if (!night) return { error };
  const guests = parseGuests(form, await listPeople(), admin.id);
  if (!guests) return NO_GUESTS;
  if (!(await saveNight(night, guests))) return { error: "Could not post it. Try again." };
  revalidatePath("/", "layout");
  redirect("/nights");
}

export async function changeNight(id: string, _: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const { night, error } = parseNight(form, new Date(), SLUGS);
  if (!night) return { error };
  const guests = parseGuests(form, await listPeople(), admin.id);
  if (!guests) return NO_GUESTS;
  if (!(await saveNight(night, guests, id))) return { error: "Could not save it. Try again." };
  revalidatePath("/", "layout");
  redirect("/nights");
}

export async function cancelNight(id: string): Promise<FormState> {
  await requireAdmin();
  if (!(await deleteNight(id))) return { error: "Could not cancel it. Try again." };
  revalidatePath("/", "layout");
  redirect("/nights");
}
