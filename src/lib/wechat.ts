/** WeChat's own browser, on phones and computers. */
export const isWeChat = (userAgent: string | null) => /MicroMessenger/i.test(userAgent ?? "");
