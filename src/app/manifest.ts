import type { MetadataRoute } from "next";

const icon = (size: number, purpose: "any" | "maskable") => ({
  src: `/app-icon-${size}.png`,
  sizes: `${size}x${size}`,
  type: "image/png",
  purpose,
});

/** Lets phones keep the site on the home screen and open it like an app, without browser bars. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Gamespace",
    short_name: "Gamespace",
    description: "Game night, in one place.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#050506",
    theme_color: "#050506",
    // The letters sit inside the circle Android may cut out, so one picture does for both.
    icons: [icon(192, "any"), icon(512, "any"), icon(192, "maskable"), icon(512, "maskable")],
  };
}
