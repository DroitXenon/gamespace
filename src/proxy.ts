import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { askedNight, NIGHT_HEADER } from "@/lib/night-invite";
import { isSupabaseConfigured, supabaseEnv } from "@/lib/supabase/env";

// Keeps the session cookie fresh. Access is decided in lib/auth.ts, not here.
export async function proxy(request: NextRequest) {
  const night = askedNight(request.nextUrl.searchParams.get("night"));
  if (night) request.headers.set(NIGHT_HEADER, night);
  else request.headers.delete(NIGHT_HEADER);

  let response = NextResponse.next({ request });
  if (!isSupabaseConfigured) return response;

  const { url, key } = supabaseEnv();
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(all, headers) {
        all.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        all.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        Object.entries(headers ?? {}).forEach(([name, value]) =>
          response.headers.set(name, value),
        );
      },
    },
  });
  await supabase.auth.getClaims();
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|sw.js|apple-icon.png|app-icon-|manifest.webmanifest).*)"],
};
