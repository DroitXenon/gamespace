import { NavLink } from "@/components/motion";

/**
 * "Back" on every page, Chinese ones too. It stays under the header while the page scrolls, so it
 * must sit directly inside `Page`: a smaller box would carry it away. The ring keeps it apart from
 * what passes below.
 */
export function BackLink({ href, className = "" }: { href: string; className?: string }) {
  return (
    <NavLink
      data-pill
      href={href}
      className={`sticky top-[calc(var(--header)+0.5rem)] z-10 inline-flex min-h-11 items-center self-start rounded-full bg-surface px-4 font-semibold shadow-[0_0_0_4px_var(--color-ground)] ${className}`}
    >
      Back
    </NavLink>
  );
}
