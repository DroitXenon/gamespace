import { NavLink, TripForm } from "@/components/motion";
import { logOut } from "@/app/(auth)/actions";

/** Stays at the top while the page scrolls under it. Its height is `--header` in `globals.css`. */
export function SiteHeader({ name }: { name: string }) {
  return (
    <header className="site-header">
      <div className="gutter mx-auto flex h-14 max-w-5xl items-center justify-between gap-2">
        <NavLink
          data-brand
          href="/"
          className="display flex min-h-14 items-center text-base min-[360px]:text-lg"
        >
          Gamespace
        </NavLink>
        <div className="flex min-w-0 items-center gap-2 min-[360px]:gap-3">
          <NavLink
            href="/me"
            aria-label={`${name}, profile setting`}
            className="min-w-11 truncate text-right leading-11 font-semibold active:text-muted"
          >
            {name}
          </NavLink>
          <TripForm action={logOut} way="out">
            <button className="min-h-11 rounded-full border border-line px-3 min-[360px]:px-4 whitespace-nowrap active:bg-surface">
              Log out
            </button>
          </TripForm>
        </div>
      </div>
    </header>
  );
}
