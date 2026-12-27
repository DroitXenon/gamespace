"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import type { FormState } from "@/lib/form-state";
import { deleteNight, saveNight } from "@/lib/night-store";
import { parseNight } from "@/lib/nights";

// Every action here checks requireAdmin() itself: a browser can call any of them directly.

export async function postNight(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { night, error } = parseNight(form, new Date());
  if (!night) return { error };
  if (!(await saveNight(night))) return { error: "Could not post it. Try again." };
  revalidatePath("/", "layout");
  redirect("/nights");
}

export async function changeNight(id: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const { night, error } = parseNight(form, new Date());
  if (!night) return { error };
  if (!(await saveNight(night, id))) return { error: "Could not save it. Try again." };
  revalidatePath("/", "layout");
  redirect("/nights");
}

export async function cancelNight(id: string): Promise<FormState> {
  await requireAdmin();
  if (!(await deleteNight(id))) return { error: "Could not cancel it. Try again." };
  revalidatePath("/", "layout");
  redirect("/nights");
}
