import Image from "next/image";
import Link from "next/link";
import { BackLink } from "@/components/back-link";
import type { Member } from "@/lib/auth";
import { getLang } from "@/lib/lang";
import { getCombos, getGuides, getMatchupVotes, getPlayers, type Player } from "./data";
import { combos as knownCombos } from "./combos";
import { AddEntry, RemoveEntry } from "./entry-forms";
import { Face } from "./face";
import { facts } from "./facts";
import { KeyStats, TierBadge } from "./fighter-facts";
import { MatchupVote } from "./matchup-vote";
import { chart } from "./matchups";
import { bodyUrl } from "./portraits";
import { frameDataLinks, winRatesUrl, type Fighter } from "./roster";
import { fighterName, smashText } from "./t";
import { VideoList } from "./video-list";
import { videos } from "./videos";
import { chineseCombo } from "./zh-combos";
import { zhIntros } from "./zh-intros";

const SECTIONS = ["Stats", "Tutorials", "Combos", "Matchups", "Guides", "Links"];

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-4">
      <h2 className="mb-3 text-2xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

/** One line in a ruled list that opens another site. */
function LinkRow({ href, title, detail }: { href: string; title: string; detail: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="flex min-h-14 min-w-0 flex-1 flex-col justify-center py-2.5 active:text-smash"
    >
      <span className="text-lg leading-snug font-semibold break-words">{title}</span>
      <span className="truncate text-sm text-muted">{detail}</span>
    </a>
  );
}

/** A form that stays folded away until someone wants it. */
function Foldout({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <details className="group border-b border-rule">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-lg font-semibold [&::-webkit-details-marker]:hidden">
        {label}
        <svg
          viewBox="0 0 24 24"
          aria-hidden
          className="size-5 fill-none stroke-current stroke-2 group-open:rotate-45"
        >
          <path d="M12 4v16M4 12h16" />
        </svg>
      </summary>
      <div className="pt-2 pb-6">{children}</div>
    </details>
  );
}

export async function FighterPage({ fighter, member }: { fighter: Fighter; member: Member }) {
  const { id } = fighter;
  const t = smashText(await getLang());
  const chinese = t.lang === "zh";
  const name = fighterName(t, id);
  const namesOf = (list: Player[]) => t.list(list.map((player) => player.name));
  const [players, guides, combos, votes] = await Promise.all([
    getPlayers(),
    getGuides(id),
    getCombos(id),
    getMatchupVotes(id),
  ]);
  const about = facts[id];
  const authors = new Map(players.map((player) => [player.id, player.name]));
  const authorOf = (profileId: string) => authors.get(profileId) ?? t("a member");
  const mains = players.filter(({ picks }) => picks?.main === id);
  const secondaries = players.filter(({ picks }) => picks?.secondaries.includes(id));
  const tutorials = videos[id] ?? [];
  const mine = Object.fromEntries(
    votes.filter((vote) => vote.profileId === member.id).map((vote) => [vote.opponent, vote.score]),
  );
  const youtube = `https://www.youtube.com/results?${new URLSearchParams({
    search_query: chinese ? `任天堂明星大乱斗 ${name} 教学` : `Smash Ultimate ${name} guide`,
  })}`;

  return (
    <main className="gutter mx-auto flex w-full max-w-2xl flex-1 flex-col gap-12 pt-2 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <header>
        <BackLink href="/games/smash">{t("Back to Smash Ultimate")}</BackLink>
        <div className="relative mt-3 h-72 overflow-hidden rounded-2xl bg-linear-to-b from-smash-deep to-smash sm:h-96">
          <Image
            decoding="sync"
            src={bodyUrl(id)}
            alt=""
            fill
            priority
            sizes="(min-width: 640px) 360px, 264px"
            className="object-contain p-3"
          />
        </div>
        <h1 className="display mt-5 text-[clamp(1.5rem,8.4vw,3.5rem)] break-words text-smash">
          {name}
        </h1>
        <div className="mt-4 flex items-start justify-between gap-5">
          <div>
            <p className="text-lg leading-snug">{chinese ? zhIntros[id] : about.intro}</p>
            <p className="mt-3 text-muted">
              {t("From {series}.", { series: t(about.series) })}
              {mains.length > 0 && t(" Mained by {names}.", { names: namesOf(mains) })}
              {secondaries.length > 0 &&
                t(" Secondary for {names}.", { names: namesOf(secondaries) })}
              {mains.length + secondaries.length === 0 && t(" Nobody here plays them yet.")}
            </p>
          </div>
          <TierBadge t={t} tier={about.tier} />
        </div>
        <nav aria-label={t("On this page")} className="-mx-4 mt-5 overflow-x-auto px-4">
          <ul className="flex w-max gap-2">
            {SECTIONS.map((section) => (
              <li key={section}>
                <a
                  href={`#${section.toLowerCase()}`}
                  className="flex min-h-11 items-center rounded-full bg-surface px-4 font-semibold"
                >
                  {t(section)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <Section id="stats" title={t("Key stats")}>
        <KeyStats t={t} facts={about} />
        <p className="mt-3 text-sm text-muted">
          {t("Tier from LumiRank, February 2025. Stats from ")}
          <a href={`https://www.ssbwiki.com/${about.wiki}`} className="underline">
            SmashWiki
          </a>
          {t(", shared under ")}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="underline">
            CC BY-SA 4.0
          </a>
          {t(".")}
        </p>
      </Section>

      <Section id="tutorials" title={t("Tutorials")}>
        {tutorials.length > 0 ? (
          <VideoList videos={tutorials} />
        ) : (
          <p className="text-muted">
            {t("IzAwSmash has no Ultimate tutorial for {name}.", { name })}
          </p>
        )}
        <div className="mt-4 flex border-y border-rule">
          <LinkRow href={youtube} title={t("Find more videos")} detail={t("Search YouTube")} />
        </div>
      </Section>

      <Section id="combos" title={t("Combos")}>
        <ul className="border-t border-rule">
          {(chinese ? knownCombos[id].map(chineseCombo) : knownCombos[id]).map(
            ({ moves, when }) => (
              <li key={moves} className="border-b border-rule py-3">
                <p className="text-lg leading-snug font-semibold">{moves}</p>
                {when && <p className="text-smash">{when}</p>}
              </li>
            ),
          )}
          {combos.map((combo) => (
            <li key={combo.id} className="flex items-center gap-2 border-b border-rule py-3">
              <div className="min-w-0 flex-1">
                <p className="text-lg leading-snug font-semibold break-words">{combo.inputs}</p>
                {combo.percent && (
                  <p className="text-smash">
                    {t("Works at {percent}", { percent: combo.percent })}
                  </p>
                )}
                {combo.note && <p className="break-words">{combo.note}</p>}
                <p className="text-sm text-muted">
                  {t("Added by {name}", { name: authorOf(combo.addedBy) })}
                  {combo.url && (
                    <>
                      {t(".")}{" "}
                      <a
                        href={combo.url}
                        target="_blank"
                        rel="noreferrer"
                        className="-my-3 inline-block py-3 underline underline-offset-4"
                      >
                        {t("Watch clip")}
                      </a>
                    </>
                  )}
                </p>
              </div>
              {combo.addedBy === member.id && (
                <RemoveEntry kind="combo" fighter={id} id={combo.id} title={combo.inputs} />
              )}
            </li>
          ))}
        </ul>
        <Foldout label={t("Add a combo")}>
          <AddEntry kind="combo" fighter={id} />
        </Foldout>
        <p className="mt-3 text-sm text-muted">
          {t("Shortened from ")}
          <a href={`https://www.ssbwiki.com/${about.wiki}`} className="underline">
            SmashWiki
          </a>
          {t(" (CC BY-SA 4.0). Weight and how they steer away can break a combo.")}
        </p>
      </Section>

      <Section id="matchups" title={t("Matchup chart")}>
        <div className="mb-4 flex border-y border-rule">
          <LinkRow
            href={winRatesUrl(id)}
            title={t("{name} tournament win rates", { name })}
            detail={t("Every matchup, on Smash Matchup")}
          />
        </div>
        <p className="mb-4 text-muted">
          {votes.length > 0
            ? t("How {name} does against each fighter, averaged from your group's ratings.", {
                name,
              })
            : t("Your group hasn't rated any matchups yet. Add the first one below.")}
        </p>
        <div className="border-t border-rule">
          {chart(votes).map(({ label, opponents }) => (
            <div key={label} className="border-b border-rule py-4">
              <h3 className="mb-2 font-semibold">{t(label)}</h3>
              <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {opponents.map(({ opponent, votes: count }) => (
                  <li key={opponent}>
                    <Link
                      href={`/games/smash/fighters/${opponent}`}
                      prefetch={false}
                      className="block"
                    >
                      <Face id={opponent} />
                      <span className="mt-1 block text-sm leading-tight">
                        {fighterName(t, opponent)}
                      </span>
                      <span className="block text-sm text-muted">
                        {t(count === 1 ? "{n} vote" : "{n} votes", { n: count })}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <Foldout label={t("Rate a matchup")}>
            <MatchupVote fighter={fighter} mine={mine} />
          </Foldout>
        </div>
      </Section>

      <Section id="guides" title={t("Guides from friends")}>
        {guides.length === 0 && (
          <p className="mb-3 text-muted">{t("Nobody has shared one yet.")}</p>
        )}
        <ul className="border-t border-rule">
          {guides.map((guide) => (
            <li key={guide.id} className="flex items-center gap-2 border-b border-rule">
              <LinkRow
                href={guide.url}
                title={guide.title}
                detail={t("{site}, added by {name}", {
                  site: new URL(guide.url).hostname.replace(/^www\./, ""),
                  name: authorOf(guide.addedBy),
                })}
              />
              {guide.addedBy === member.id && (
                <RemoveEntry kind="guide" fighter={id} id={guide.id} title={guide.title} />
              )}
            </li>
          ))}
        </ul>
        <Foldout label={t("Add a guide")}>
          <AddEntry kind="guide" fighter={id} />
        </Foldout>
      </Section>

      <Section id="links" title={t("Look it up")}>
        <ul className="border-t border-rule">
          {frameDataLinks(fighter).map(({ label, url }) => (
            <li key={url} className="flex border-b border-rule">
              <LinkRow
                href={url}
                title={t("{name} frame data", { name: label === fighter.name ? name : t(label) })}
                detail={t("Ultimate Frame Data")}
              />
            </li>
          ))}
          <li className="flex border-b border-rule">
            <LinkRow
              href={`https://www.ssbwiki.com/${about.wiki}`}
              title={t("{name} on SmashWiki", { name })}
              detail={t("Moves, history and changes")}
            />
          </li>
        </ul>
      </Section>
    </main>
  );
}
