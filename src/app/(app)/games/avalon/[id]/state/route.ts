import { getNews } from "@/games/avalon/store";
import { getMember } from "@/lib/auth";

const headers = { "Cache-Control": "private, no-store" };

/** Polled by every phone at the table. Empty when nothing changed since `version`. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const member = await getMember();
  if (!member) return new Response(null, { status: 401, headers });
  const seen = new URL(request.url).searchParams.get("version");
  const news = await getNews((await params).id, member, seen);
  if (!news) return new Response(null, { status: 404, headers });
  if (news === "same") return new Response(null, { status: 204, headers });
  return Response.json(news, { headers });
}
