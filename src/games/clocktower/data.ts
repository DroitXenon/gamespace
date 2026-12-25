import "server-only";
import { createUserClient } from "@/lib/supabase/server";
import { parseNotebook, type Notebook } from "./notebook";

export type NotebookSummary = { id: string; title: string; script: string; createdAt: string };
export type SavedNotebook = { id: string; title: string; rev: string; book: Notebook };

export const isNotebookId = (id: string) =>
  /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);

/** Row level security limits both of these to the member's own notebooks. */
export async function getNotebooks(): Promise<NotebookSummary[]> {
  const supabase = await createUserClient();
  const { data, error } = await supabase
    .from("clocktower_notebooks")
    .select("id, title, created_at, script:data->script->>name")
    .order("updated_at", { ascending: false });
  if (error) throw new Error(`Could not load notebooks: ${error.message}`);
  return data.map((row) => ({
    id: row.id,
    title: row.title,
    script: String(row.script ?? ""),
    createdAt: row.created_at,
  }));
}

export async function getNotebook(id: string): Promise<SavedNotebook | null> {
  if (!isNotebookId(id)) return null;
  const supabase = await createUserClient();
  const { data, error } = await supabase
    .from("clocktower_notebooks")
    .select("id, title, rev, data")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Could not load the notebook: ${error.message}`);
  if (!data) return null;
  const book = parseNotebook(data.data);
  if (!book) throw new Error("This notebook is damaged and cannot be opened.");
  return { id: data.id, title: data.title, rev: data.rev, book };
}
