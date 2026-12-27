export type Device = "iphone" | "android" | "computer";

/** Which way of adding to the home screen this device has. WeChat never gets here: see `wechat-gate.tsx`. */
export function deviceOf(userAgent: string, touchPoints: number): Device {
  if (/iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1)) {
    return "iphone";
  }
  return /Android/.test(userAgent) ? "android" : "computer";
}

/** The steps for Safari and Chrome. Chrome on Android mostly asks by itself instead. */
export function stepsFor(device: Exclude<Device, "computer">, userAgent: string): string[] {
  if (device === "android") {
    return [
      "Tap the three dots at the top right of Chrome.",
      "Tap Add to Home screen, then Install.",
      "Open Gamespace from its new icon.",
    ];
  }
  return [
    /CriOS/.test(userAgent) // Chrome's name on an iPhone.
      ? "Tap Share at the right of Chrome's address bar."
      : "Tap Share in Safari. It may be behind the ... button.",
    "Scroll down and tap Add to Home Screen, then Add.",
    "Open Gamespace from its new icon and log in once.",
  ];
}
