import { BackLink } from "./back-link";
import { NavLink, Page } from "./motion";

export const adminRows = "mt-3 divide-y divide-rule border-y border-rule";

export function AdminPage(props: { title: string; back: string; children: React.ReactNode }) {
  return (
    <Page className="gutter mx-auto flex w-full max-w-xl flex-1 flex-col gap-10 pt-3 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <div className="flex flex-col items-start gap-6">
        <BackLink href={props.back} />
        <h1 className="display max-w-full text-[clamp(1.75rem,8.5vw,2.5rem)] break-words">
          {props.title}
        </h1>
      </div>
      {props.children}
    </Page>
  );
}

export function AdminSection(props: { title: string; note?: string; children?: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-2xl font-bold">{props.title}</h2>
      {props.note && <p className="mt-1 text-muted">{props.note}</p>}
      {props.children}
    </section>
  );
}

export function AdminLink(props: { href: string; note?: string; children: React.ReactNode }) {
  return (
    <NavLink
      href={props.href}
      className="flex min-h-16 items-center gap-3 py-2 text-lg font-semibold active:bg-surface"
    >
      {props.children}
      {props.note && (
        <span className="ml-auto shrink-0 text-base font-normal text-muted">{props.note}</span>
      )}
    </NavLink>
  );
}
