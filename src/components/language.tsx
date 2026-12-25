"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useTransition } from "react";
import { CHINESE_GAMES, LANG_COOKIE, type Lang } from "@/lib/i18n";

const LangContext = createContext<Lang>("en");

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext value={lang}>{children}</LangContext>;
}

export const useLang = () => useContext(LangContext);

const hasChinese = (path: string) => {
  const [, section, game] = path.split("/");
  return section === "games" && CHINESE_GAMES.includes(game);
};

/** Tells browsers and screen readers which language a game's pages are in. */
export function GameLanguage({ children }: { children: React.ReactNode }) {
  const lang = useLang();
  const chinese = hasChinese(usePathname()) && lang === "zh";
  return (
    <div lang={chinese ? "zh-CN" : "en"} className="contents">
      {children}
    </div>
  );
}

export function LogOutLabel() {
  const chinese = hasChinese(usePathname());
  return useLang() === "zh" && chinese ? "退出登录" : "Log out";
}

/** On pages of games with a Chinese version, a button that switches language; elsewhere, `children`. */
export function LanguageButton({ children }: { children: React.ReactNode }) {
  const lang = useLang();
  const router = useRouter();
  const [pending, start] = useTransition();
  if (!hasChinese(usePathname())) return children;
  const other = lang === "zh" ? "en" : "zh";
  return (
    <button
      type="button"
      lang={other === "zh" ? "zh-CN" : "en"}
      aria-label={other === "zh" ? "切换到中文" : "Switch to English"}
      disabled={pending}
      onClick={() => {
        document.cookie = `${LANG_COOKIE}=${other}; path=/; max-age=31536000; samesite=lax`;
        start(() => router.refresh());
      }}
      className="min-h-11 min-w-11 rounded-full border border-line px-3 font-semibold whitespace-nowrap active:bg-surface disabled:opacity-60 min-[360px]:px-4"
    >
      {other === "zh" ? "中文" : "EN"}
    </button>
  );
}
