import type { NextRequest } from "next/server";
import { findPlayable } from "@/games/playable";
import { keyMatches } from "@/lib/calendar-key";
import { calendarFile } from "@/lib/night-links";
import { nightForGuest } from "@/lib/night-store";

const missing = () => new Response("This game night is not there any more.", { status: 404 });

/** The night as a calendar file. No login: the key in the link stands for the guest. */
export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const query = request.nextUrl.searchParams;
  const guest = query.get("guest") ?? "";
  if (!keyMatches(id, guest, query.get("key") ?? "")) return missing();
  // Asked again each time, so the link stops working for someone who is no longer invited.
  const night = await nightForGuest(id, guest);
  if (!night) return missing();
  const games = night.games.flatMap((slug) => findPlayable(slug)?.name ?? []);
  return new Response(calendarFile({ ...night, id }, games, new Date()), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="game-night.ics"',
      "Cache-Control": "private, no-store",
    },
  });
}
