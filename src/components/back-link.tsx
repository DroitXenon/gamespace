import { NavLink } from "@/components/motion";

/** "Back" on every page, Chinese ones too. */
export function BackLink({ href }: { href: string }) {
  return (
    <NavLink
      href={href}
      className="inline-flex min-h-11 items-center self-start rounded-full bg-surface px-4 font-semibold"
    >
      Back
    </NavLink>
  );
}
