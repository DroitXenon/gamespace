import { getSnapshot } from "@/games/three-kingdoms/store";
import { getMember } from "@/lib/auth";

const headers = { "Cache-Control": "private, no-store" };

/** Polled by every phone at the table. Empty when nothing changed since `version`. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const member = await getMember();
  if (!member) return new Response(null, { status: 401, headers });
  const snapshot = await getSnapshot((await params).id, member);
  if (!snapshot) return new Response(null, { status: 404, headers });
  if (new URL(request.url).searchParams.get("version") === String(snapshot.version)) {
    return new Response(null, { status: 204, headers });
  }
  return Response.json(snapshot, { headers });
}
