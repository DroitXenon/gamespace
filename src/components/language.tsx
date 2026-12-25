"use client";

import { usePathname } from "next/navigation";
import { CHINESE_GAMES } from "@/lib/i18n";

const useChinese = () => {
  const [, section, game] = usePathname().split("/");
  return section === "games" && CHINESE_GAMES.includes(game);
};

/** Tells browsers and screen readers which language a game's pages are in. */
export function GameLanguage({ children }: { children: React.ReactNode }) {
  return (
    <div lang={useChinese() ? "zh-CN" : "en"} className="contents">
      {children}
    </div>
  );
}

export function LogOutLabel() {
  return useChinese() ? "退出登录" : "Log out";
}
