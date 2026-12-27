/** Set once someone chooses to stay in WeChat, so they are asked once per visit. */
export const STAY_COOKIE = "stay-in-wechat";

/** WeChat's own browser, on phones and computers. */
export const isWeChat = (userAgent: string | null) => /MicroMessenger/i.test(userAgent ?? "");
