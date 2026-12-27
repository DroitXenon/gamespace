import { describe, expect, it } from "vitest";
import { deviceOf, stepsFor } from "./install-steps";

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1";
const ANDROID =
  "Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36";
const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15";

describe("deviceOf", () => {
  it("tells phones and computers apart", () => {
    expect(deviceOf(IPHONE, 5)).toBe("iphone");
    expect(deviceOf(ANDROID, 5)).toBe("android");
    expect(deviceOf(MAC, 0)).toBe("computer");
  });
  it("knows an iPad that says it is a Mac", () => {
    expect(deviceOf(MAC, 5)).toBe("iphone");
  });
});

describe("stepsFor", () => {
  it("tells Safari and Chrome apart on an iPhone", () => {
    expect(stepsFor("iphone", IPHONE)[0]).toContain("Safari");
    expect(stepsFor("iphone", `${IPHONE} CriOS/140.0`)[0]).toContain("Chrome");
  });
  it("gives Android the steps for Chrome", () => {
    expect(stepsFor("android", ANDROID)[0]).toContain("Chrome");
  });
});
