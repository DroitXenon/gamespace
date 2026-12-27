"use client";

import { useEffect, useRef, useState } from "react";
import { Sheet } from "@/components/sheet";
import { ROLES } from "./engine";
import {
  Action,
  buttonClass,
  headingClass,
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
          <div className={`${panelClass} flip-in bg-surface!`}>
            <RoleFace view={view} />
          </div>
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
  const card = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const hide = () => setOpen(false);
    const timer = setTimeout(hide, SHOWN_MS);
    // A locked phone stops the timer, so hide it before anyone unlocks it.
    document.addEventListener("visibilitychange", hide);
    card.current?.scrollIntoView({ block: "nearest" });
    bar.current?.animate({ transform: ["scaleX(1)", "scaleX(0)"] }, SHOWN_MS);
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
        onClick={() => setOpen(!open)}
        className={`${quietButtonClass} w-full`}
      >
        {open ? t("Hide my role") : t("Show my role")}
      </button>
      {open && (
        <div ref={card} className="rise pt-4">
          <span ref={bar} aria-hidden className="mb-4 block h-1 origin-left rounded-full bg-ink" />
          <RoleFace view={view} />
        </div>
      )}
    </section>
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
          <div className="flex flex-col gap-6 pt-2">
            <section>
              <h3 className={headingClass}>{t("Roles in this game")}</h3>
              <p className="mt-2 text-lg text-avalon">{roleList(side(false))}</p>
              <p className="mt-1 text-lg text-evil">{roleList(side(true))}</p>
            </section>
            <MyRole view={view} />
          </div>
        </Sheet>
      )}
      {panel === "rules" && (
        <Sheet title={t("How to play")} done={t("Close")} onClose={close}>
          <div className="flex flex-col gap-10 pt-2">
            <Rules />
          </div>
        </Sheet>
      )}
    </div>
  );
}
