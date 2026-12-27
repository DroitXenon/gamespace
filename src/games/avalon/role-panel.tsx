"use client";

import { useEffect, useRef, useState } from "react";
import { posterGrey } from "@/components/poster-art";
import { Sheet } from "@/components/sheet";
import { AvalonArt } from "./art";
import { ROLES, type Role } from "./engine";
import {
  Action,
  buttonClass,
  names,
  panelClass,
  quietButtonClass,
  roleList,
  type PhaseProps,
} from "./parts";
import { Rules } from "./rules";
import { t } from "./t";
import { ROLE_HINTS } from "./text";
import type { View } from "./view";

const SHOWN_MS = 3000;
/** How long the card takes to turn over; `.role-card` in `globals.css` has the same time. */
const TURN_MS = 800;

/** Everything this member may know. Laid out the same for every role. */
function RoleFace({ view }: { view: View }) {
  const { role, knows } = view.me;
  if (!role) return null;
  return (
    <>
      <p className="display text-3xl">{t(ROLES[role].name)}</p>
      <p className="mt-2 font-bold">{ROLES[role].evil ? t("You are evil.") : t("You are good.")}</p>
      <p className="mt-1">{t(ROLE_HINTS[role])}</p>
      {knows && (
        <p className="mt-3 break-words">
          {t(knows.as)}
          {t(": ")}
          <strong>{names(view, knows.players) || t("nobody")}</strong>
        </p>
      )}
    </>
  );
}

/** A card that arrives face down and turns over. Every role's card looks and moves the same. */
function RoleCard({ view, children }: { view: View; children?: React.ReactNode }) {
  return (
    <div className="role-card">
      <div className="role-card-turn">
        <div className={`role-card-front ${panelClass} bg-surface!`}>
          {children}
          <RoleFace view={view} />
        </div>
        <div
          aria-hidden
          className={`role-card-back rounded-2xl border border-white/10 ${posterGrey}`}
        >
          <AvalonArt className="size-28" />
        </div>
      </div>
    </div>
  );
}

/** The first look at your role. It stays until you confirm, so there is time to read it. */
export function Reveal({ view, pending, send }: PhaseProps) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const hide = () => setOpen(false);
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, [open]);
  if (!view.me.role || view.acted.includes(view.me.id)) return null;
  return (
    <Action>
      {open ? (
        <>
          <RoleCard view={view} />
          <button
            type="button"
            disabled={pending}
            onClick={() => send({ type: "ready" })}
            className={buttonClass}
          >
            {t("I know my role")}
          </button>
        </>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className={buttonClass}>
          {t("Reveal my role")}
        </button>
      )}
    </Action>
  );
}

/**
 * Hidden until tapped, and again after three seconds. It looks the same for every role, so a
 * glance across the table gives nothing away.
 */
function MyRole({ view }: { view: View }) {
  const [open, setOpen] = useState(false);
  /** Each look gets a new card, so it turns over again. */
  const [looks, setLooks] = useState(0);
  const card = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const hide = () => setOpen(false);
    // The three seconds start once the card has turned over.
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const delay = still ? 0 : TURN_MS;
    const timer = setTimeout(hide, delay + SHOWN_MS);
    // A locked phone stops the timer, so hide it before anyone unlocks it.
    document.addEventListener("visibilitychange", hide);
    bar.current?.animate({ transform: ["scaleX(1)", "scaleX(0)"] }, { duration: SHOWN_MS, delay });
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [open]);

  if (!view.me.role) return null;
  return (
    <section>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          if (!open) setLooks(looks + 1);
          setOpen(!open);
        }}
        className={`${quietButtonClass} w-full`}
      >
        {open ? t("Hide my role") : t("Show my role")}
      </button>
      {/* The panel makes room and closes up smoothly, but the role itself is gone at once. */}
      <div
        ref={card}
        inert={!open}
        onTransitionEnd={(event) => {
          if (open && event.target === card.current) {
            card.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
          }
        }}
        className={`grid transition-[grid-template-rows] duration-450 ease-(--ease-out) ${
          open ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
        }`}
      >
        <div className="min-h-0 overflow-y-clip">
          {looks > 0 && (
            <div key={looks} className="pt-4">
              <RoleCard view={view}>
                <span
                  ref={bar}
                  aria-hidden
                  className="mb-4 block h-1 origin-left rounded-full bg-ink"
                />
              </RoleCard>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** One side's roles, a line each. */
function Side({ title, roles, colour }: { title: string; roles: Role[]; colour: string }) {
  return (
    <div className={`${panelClass} bg-surface!`}>
      <h4 className={`font-bold ${colour}`}>{title}</h4>
      <ul className="mt-2 flex flex-col gap-1.5 text-lg font-semibold">
        {[...new Set(roles)].map((role) => (
          <li key={role}>{roleList(roles.filter((other) => other === role))}</li>
        ))}
      </ul>
    </div>
  );
}

/** Opens the roles in this game, with your own behind another tap, or the rules. */
export function GameButtons({ view, onNotes }: { view: View; onNotes: () => void }) {
  const [panel, setPanel] = useState<"roles" | "rules" | null>(null);
  const close = () => setPanel(null);
  const side = (evil: boolean) => view.inPlay.filter((role) => ROLES[role].evil === evil);
  return (
    <div className="grid grid-cols-3 gap-3">
      <button type="button" onClick={() => setPanel("roles")} className={quietButtonClass}>
        {t("Role")}
      </button>
      <button type="button" onClick={() => setPanel("rules")} className={quietButtonClass}>
        {t("How to play")}
      </button>
      <button type="button" onClick={onNotes} className={quietButtonClass}>
        {t("Notes")}
      </button>
      {panel === "roles" && (
        <Sheet title={t("Role")} done={t("Close")} onClose={close}>
          <div className="flex flex-col gap-4 pt-1">
            <section>
              <h3 className="text-muted">{t("Roles in this game")}</h3>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <Side title={t("Good")} roles={side(false)} colour="text-good" />
                <Side title={t("Evil")} roles={side(true)} colour="text-evil" />
              </div>
            </section>
            <MyRole view={view} />
          </div>
        </Sheet>
      )}
      {panel === "rules" && (
        <Sheet title={t("How to play")} done={t("Close")} onClose={close}>
          <div className="flex flex-col gap-3 pt-1">
            <Rules folded />
          </div>
        </Sheet>
      )}
    </div>
  );
}
