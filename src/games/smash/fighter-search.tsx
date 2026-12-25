"use client";

import { useSmashText } from "./t";

export function FighterSearch({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const t = useSmashText();
  return (
    <input
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={t("Search fighters")}
      aria-label={t("Search fighters")}
      autoComplete="off"
      className="h-12 w-full rounded-full border border-line bg-surface px-5 text-lg placeholder:text-muted"
    />
  );
}
