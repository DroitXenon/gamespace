import "server-only";
import { cookies } from "next/headers";
import { readTicket, type Ticket, TICKET_SECONDS, writeTicket } from "./onboard-ticket";

const COOKIE = "onboard";
const PATH = "/onboard";

/** Lets this browser open the onboard page for an hour. Check the PIN or the code first. */
export async function allowOnboarding(ticket: Ticket) {
  (await cookies()).set(COOKIE, writeTicket(ticket), {
    path: PATH,
    maxAge: TICKET_SECONDS,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}

export const onboardTicket = async () => readTicket((await cookies()).get(COOKIE)?.value);

export async function endOnboarding() {
  (await cookies()).delete({ name: COOKIE, path: PATH });
}
