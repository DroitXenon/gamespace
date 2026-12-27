import { describe, expect, it } from "vitest";
import { isWeChat } from "./wechat";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15";
const ANDROID = "Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 Chrome/140.0 Mobile";
const WINDOWS = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0";

describe("isWeChat", () => {
  it("spots WeChat on phones and computers", () => {
    expect(isWeChat(`${IPHONE} Mobile/15E148 MicroMessenger/8.0.50 NetType/WIFI`)).toBe(true);
    expect(isWeChat(`${ANDROID} MicroMessenger/8.0.50.2700 WeChat/arm64`)).toBe(true);
    expect(isWeChat(`${WINDOWS} MicroMessenger/7.0.20.1781 WindowsWechat`)).toBe(true);
  });
  it("leaves other browsers alone", () => {
    expect(isWeChat(`${IPHONE} Version/19.0 Safari/604.1`)).toBe(false);
    expect(isWeChat(`${ANDROID} Safari/537.36`)).toBe(false);
    expect(isWeChat(null)).toBe(false);
  });
});
