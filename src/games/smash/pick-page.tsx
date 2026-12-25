import { BackLink } from "@/components/back-link";
import { Page } from "@/components/motion";
import type { Picks } from "./input";
import { Picker, type SavePicks } from "./picker";

/** Choosing a main and secondaries, for yourself or, as the admin, for someone else. */
export function PickPage(props: {
  title: string;
  back: string;
  initial: Picks | null;
  save: SavePicks;
}) {
  return (
    <Page className="mx-auto flex w-full max-w-5xl flex-1 flex-col">
      {/* A solid strip, because the search box stays right below it. */}
      <div className="gutter sticky top-(--header) z-10 flex h-15 bg-ground pt-3">
        <BackLink href={props.back} />
      </div>
      <h1 className="gutter display mt-3 pb-1 text-3xl break-words">{props.title}</h1>
      <Picker initial={props.initial} save={props.save} />
    </Page>
  );
}
