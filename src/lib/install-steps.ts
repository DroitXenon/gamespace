export type Device = "iphone" | "android" | "in-app" | "computer";

/** Which way of adding to the home screen this browser has. */
export function deviceOf(userAgent: string, touchPoints: number): Device {
  const iphone =
    /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1);
  const android = /Android/.test(userAgent);
  if (!iphone && !android) return "computer";
  // Browsers inside chat apps cannot add anything to the home screen.
  if (/MicroMessenger|QQ\/|Instagram|FBAN|FBAV|Line\//.test(userAgent)) return "in-app";
  return iphone ? "iphone" : "android";
}

export const STEPS: Record<Exclude<Device, "computer">, string[]> = {
  iphone: [
    "Tap Share in your browser. In Safari it may be behind the ... button.",
    "Scroll down and tap Add to Home Screen, then Add.",
    "Open Gamespace from its new icon and log in once.",
  ],
  android: [
    "Open your browser's menu, usually three dots at the top.",
    "Tap Install app or Add to Home screen.",
    "Open Gamespace from its new icon.",
  ],
  "in-app": [
    "Open this chat app's menu, usually three dots at the top.",
    "Choose to open the page in Safari or Chrome.",
    "Log in there and tap Add to Home Screen again.",
  ],
};
