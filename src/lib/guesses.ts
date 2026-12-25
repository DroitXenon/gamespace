import "server-only";
import { createAdminClient } from "./supabase/server";

const WINDOW_SECONDS = 15 * 60;

export const pinGuesses = { key: (memberId: string) => `pin:${memberId}`, max: 5 };
/** Shared by everyone: the code is short, and addresses are too easy to change to count by. */
export const inviteGuesses = { key: "invite", max: 10 };

/** Counts a guess. Returns a message if there have been too many; call before checking the guess. */
export async function guessBlocked(key: string, max: number): Promise<string | null> {
  const { data, error } = await createAdminClient().rpc("count_guess", {
    guess_key: key,
    max_guesses: max,
    window_seconds: WINDOW_SECONDS,
  });
  if (error) throw new Error(`Could not count guess: ${error.message}`);
  if (!data) return null;
  const minutes = Math.ceil(data / 60);
  return `Too many tries. Wait ${minutes} ${minutes === 1 ? "minute" : "minutes"}, then try again.`;
}

export async function clearGuesses(key: string) {
  await createAdminClient().from("guess_limits").delete().eq("key", key);
}
