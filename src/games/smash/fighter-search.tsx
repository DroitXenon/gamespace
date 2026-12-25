"use client";

export function FighterSearch({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <input
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder="Search fighters"
      aria-label="Search fighters"
      autoComplete="off"
      className="h-12 w-full rounded-full border border-line bg-surface px-5 text-lg placeholder:text-muted"
    />
  );
}
