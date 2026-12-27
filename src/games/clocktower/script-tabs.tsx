"use client";

import { Late } from "@/components/motion";
import { useState } from "react";
import { CharacterList } from "./character-list";
import { choiceClass } from "./parts";
import { charactersOf, type Script } from "./script";
import { ScriptReference } from "./script-reference";
import { t } from "./t";

/** A script on its own page: its night order and its characters, one at a time. */
export function ScriptTabs({ script }: { script: Script }) {
  const [tab, setTab] = useState<"Script" | "Characters">("Script");
  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        {(["Script", "Characters"] as const).map((name) => (
          <button
            key={name}
            aria-pressed={tab === name}
            onClick={() => setTab(name)}
            className={choiceClass(tab === name)}
          >
            {t(name)}
          </button>
        ))}
      </div>
      <Late key={tab}>
        {tab === "Script" ? (
          <ScriptReference script={script} />
        ) : (
          <CharacterList characters={charactersOf(script)} />
        )}
      </Late>
    </>
  );
}
