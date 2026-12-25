import "server-only";
import { isAdmin, getMember } from "@/lib/auth";
import { isOn, saveSetting } from "@/lib/settings";
import { OPTIONAL_ROLES, type OptionalRole } from "./engine";

const ANYONE = "avalon.anyoneStarts";
const roleKey = (role: OptionalRole) => `avalon.role.${role}`;

export const anyoneStarts = () => isOn(ANYONE, false);
export const saveAnyoneStarts = (on: boolean) => saveSetting(ANYONE, on);

/** Whether the signed-in member may open games. */
export async function canOpenGames(): Promise<boolean> {
  if (!(await getMember())) return false;
  return (await isAdmin()) || (await anyoneStarts());
}

/** The optional roles a new game begins with. Its host can still change them. */
export async function startingRoles(): Promise<OptionalRole[]> {
  const on = await Promise.all(OPTIONAL_ROLES.map((role) => isOn(roleKey(role), false)));
  return OPTIONAL_ROLES.filter((_, i) => on[i]);
}
export const saveStartingRole = (role: OptionalRole, on: boolean) => saveSetting(roleKey(role), on);
