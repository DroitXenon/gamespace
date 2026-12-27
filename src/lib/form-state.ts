/** What a form's server action reports back: a problem, or that it worked. */
export type FormState = {
  error?: string;
  saved?: string;
} | null;
