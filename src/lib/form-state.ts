/** What a form's server action reports back: a problem, or that it worked. */
export type FormState = {
  error?: string;
  saved?: string;
  /** The starter PIN was right, so the member must now choose their own. */
  choosePin?: boolean;
} | null;
