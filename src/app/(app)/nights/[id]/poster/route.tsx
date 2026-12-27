import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { createElement, isValidElement, type ReactNode } from "react";
import { encode } from "uqr";
import { findPlayable } from "@/games/playable";
import { requireAdmin } from "@/lib/auth";
import { inviteLink, longDate } from "@/lib/night-invite";
import { listNights } from "@/lib/night-store";
import { whenOf } from "@/lib/nights";

const WIDTH = 1080;
const EDGE = 72;
const GAP = 24;
/** Tiles in each row, by how many games there are. */
const ROWS: Record<number, number[]> = { 1: [1], 2: [2], 3: [3], 4: [2, 2], 5: [3, 2], 6: [3, 3] };
const ROW_HEIGHT = 330;

const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));

/** A QR code as one path. Pressing and holding it in a chat opens the link. */
function qr(text: string) {
  const { data, size } = encode(text, { border: 2, ecc: "M" });
  const path = data
    .flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : "")))
    .join("");
  return { path, size };
}

/** A colour as the grey of the same brightness, lifted a little to stand out on the dark tiles. */
function greyOf(hex: string) {
  const full = hex.length === 4 ? hex.replace(/[\da-f]/gi, "$&$&") : hex;
  const [red, green, blue] = [1, 3, 5].map((at) => parseInt(full.slice(at, at + 2), 16));
  const light = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
  const level = Math.round(255 * light ** 0.75);
  return `rgb(${level},${level},${level})`;
}

/** The same drawing without colour. The poster's renderer has no greyscale filter, so it repaints. */
function inGrey(node: ReactNode): ReactNode {
  if (Array.isArray(node)) return node.map(inGrey);
  if (!isValidElement<Record<string, unknown>>(node)) return node;
  const { type, props, key } = node;
  // The drawings are plain functions without hooks.
  if (typeof type === "function") return inGrey((type as (props: unknown) => ReactNode)(props));
  const painted = Object.entries(props).map(([name, value]) => [
    name,
    name === "children"
      ? inGrey(value as ReactNode)
      : typeof value === "string" && /^#([\da-f]{3}){1,2}$/i.test(value)
        ? greyOf(value)
        : value,
  ]);
  return createElement(type, { ...Object.fromEntries(painted), key });
}

/**
 * The invitation as a black and white picture, for the host to send. Like the message, it leaves
 * out the address.
 */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const night = (await listNights(true)).find((one) => one.id === id);
  if (!night) return new Response("This game night is not there any more.", { status: 404 });

  const when = whenOf(night, new Date());
  const games = night.games.map(findPlayable).filter((game) => game !== undefined);
  const rows = games.length > 6 ? [3, 3, games.length - 6] : (ROWS[games.length] ?? []);
  const tiles = rows.map((count, i) => {
    const before = rows.slice(0, i).reduce((sum, one) => sum + one, 0);
    return games.slice(before, before + count);
  });
  const code = qr(inviteLink(night.id));
  const [display, text] = await Promise.all([
    font("ArchivoExpanded-ExtraBold.ttf"),
    font("Archivo-SemiBold.ttf"),
  ]);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: EDGE,
        color: "#ffffff",
        backgroundColor: "#000000",
        fontFamily: "Archivo",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontFamily: "Display", fontSize: 32, letterSpacing: -1 }}>GAMESPACE</div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginTop: 20,
            fontFamily: "Display",
            fontSize: 190,
            lineHeight: 0.92,
            letterSpacing: -9,
          }}
        >
          <span>GAME</span>
          <span>NIGHT</span>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
        <div
          style={{
            width: 190,
            height: 190,
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 40,
            color: "#000000",
            backgroundColor: "#ffffff",
          }}
        >
          <span style={{ fontSize: 40 }}>{when.month.toUpperCase()}</span>
          <span style={{ fontFamily: "Display", fontSize: 92, lineHeight: 1, letterSpacing: -4 }}>
            {when.day}
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
          <span style={{ fontSize: 44 }}>{longDate(night)}</span>
          <span style={{ fontFamily: "Display", fontSize: 84, lineHeight: 1.1, letterSpacing: -3 }}>
            {when.time}
          </span>
          <span style={{ fontSize: 44, lineHeight: 1.15, wordBreak: "break-word" }}>
            {night.place}
          </span>
        </div>
      </div>

      {tiles.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: GAP }}>
          {tiles.map((row, y) => (
            <div key={y} style={{ display: "flex", gap: GAP }}>
              {row.map(({ slug, name, Art }) => (
                <div
                  key={slug}
                  style={{
                    height: ROW_HEIGHT,
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingBottom: 26,
                    borderRadius: 36,
                    overflow: "hidden",
                    backgroundImage: "linear-gradient(45deg, #1c1c1c, #363636)",
                  }}
                >
                  {/* Taller than the drawing, so that the controller's cable reaches the top. */}
                  {inGrey(<Art viewBox="-12 -18 124 124" width={230} height={230} />)}
                  <span
                    style={{
                      height: 72,
                      display: "flex",
                      alignItems: "center",
                      padding: "0 16px",
                      fontSize: 32,
                      lineHeight: 1.1,
                      textAlign: "center",
                    }}
                  >
                    {name}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
        <svg
          width={250}
          height={250}
          viewBox={`0 0 ${code.size} ${code.size}`}
          style={{ borderRadius: 24, backgroundColor: "#ffffff" }}
        >
          <path d={code.path} fill="#000000" shapeRendering="crispEdges" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <span style={{ fontFamily: "Display", fontSize: 50, letterSpacing: -2 }}>
            SCAN THE CODE
          </span>
          <span style={{ marginTop: 8, fontSize: 34 }}>Or go to website in Safari or Chrome</span>
          <span style={{ fontSize: 34 }}>game.droitxenon.com</span>
        </div>
      </div>
    </div>,
    {
      width: WIDTH,
      height: 1120 + (rows.length > 0 ? 60 : 0) + rows.length * (ROW_HEIGHT + GAP),
      fonts: [
        { name: "Archivo", data: text, weight: 600 },
        { name: "Display", data: display, weight: 800 },
      ],
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}
