import "server-only";
import { getMember, isAdmin } from "@/lib/auth";
import { isOn, saveSetting } from "@/lib/settings";

const ANYONE = "three-kingdoms.anyoneStarts";

export const anyoneStarts = () => isOn(ANYONE, false);
export const saveAnyoneStarts = (on: boolean) => saveSetting(ANYONE, on);

/** Whether the signed-in member may open games. */
export async function canOpenGames(): Promise<boolean> {
  if (!(await getMember())) return false;
  return (await isAdmin()) || (await anyoneStarts());
}
