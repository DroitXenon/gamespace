"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useOptimistic, useTransition } from "react";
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

const CHOICES = [
  { id: "en", label: "English", tag: "en" },
  { id: "zh", label: "中文", tag: "zh-CN" },
] as const;

/** Each phone keeps its choice for a year. */
function remember(lang: Lang) {
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
}

/** Sits at the bottom of the main page and sets the language of every game's pages. */
export function LanguageSwitch() {
  const lang = useLang();
  const router = useRouter();
  const [, start] = useTransition();
  // Slides at once, without waiting for the server.
  const [shown, setShown] = useOptimistic(lang);

  function choose(next: Lang) {
    if (next === shown) return;
    remember(next);
    start(() => {
      setShown(next);
      router.refresh();
    });
  }

  return (
    <div className="mt-6 flex flex-col items-center gap-2">
      <p id="game-language" className="text-sm text-muted">
        Game language / <span lang="zh-CN">游戏语言</span>
      </p>
      <div
        role="group"
        aria-labelledby="game-language"
        className="relative grid w-full max-w-64 grid-cols-2 rounded-full bg-surface p-1"
      >
        <span
          aria-hidden
          className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-ink transition-transform duration-200 motion-reduce:transition-none ${
            shown === "zh" ? "translate-x-full" : ""
          }`}
        />
        {CHOICES.map(({ id, label, tag }) => (
          <button
            key={id}
            type="button"
            lang={tag}
            aria-pressed={shown === id}
            onClick={() => choose(id)}
            className="relative min-h-11 rounded-full font-semibold text-muted transition-colors aria-pressed:text-ground"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
