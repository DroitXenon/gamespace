"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { saveNotebook } from "./actions";
import { EXAMPLE_ID } from "./example";
import type { Notebook } from "./notebook";

export type SaveStatus = "saved" | "saving" | "error" | "conflict";
const DELAY = 700;

/** Holds the notebook and saves it shortly after each change, one save at a time. */
export function useNotebook(id: string, initial: Notebook, initialRev: string) {
  const [book, setBook] = useState(initial);
  const [status, setStatus] = useState<SaveStatus>("saved");
  const latest = useRef(initial);
  const saved = useRef(initial);
  const rev = useRef<string | null>(initialRev);
  const busy = useRef(false);
  const conflict = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    if (busy.current || conflict.current) return;
    busy.current = true;
    try {
      // Edits made during a save are picked up by the next time round.
      while (latest.current !== saved.current) {
        setStatus("saving");
        const sending = latest.current;
        const result = await saveNotebook(id, rev.current, sending);
        if ("conflict" in result) {
          conflict.current = true;
          setStatus("conflict");
          return;
        }
        if ("error" in result) {
          setStatus("error");
          return;
        }
        rev.current = result.rev;
        saved.current = sending;
      }
      setStatus("saved");
    } catch {
      setStatus("error");
    } finally {
      busy.current = false;
    }
  }, [id]);

  const update = useCallback(
    (change: (book: Notebook) => Notebook) => {
      latest.current = change(latest.current);
      setBook(latest.current);
      if (id === EXAMPLE_ID) {
        saved.current = latest.current;
        return;
      }
      if (conflict.current) return;
      setStatus("saving");
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, DELAY);
    },
    [flush, id],
  );

  /** After a conflict: keep this device's copy and replace the other one. */
  const overwrite = useCallback(() => {
    conflict.current = false;
    rev.current = null;
    void flush();
  }, [flush]);

  // Save at once when the phone is locked, the tab is hidden or the page is left.
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") void flush();
    };
    const onUnload = (event: BeforeUnloadEvent) => {
      if (latest.current !== saved.current) event.preventDefault();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("beforeunload", onUnload);
      void flush();
    };
  }, [flush]);

  return { book, status, update, retry: flush, overwrite };
}
