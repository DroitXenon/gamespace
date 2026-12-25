"use client";

import { BackLink } from "@/components/back-link";
import { useBeforeProfile } from "@/components/motion";

export function ProfileBack() {
  return <BackLink href={useBeforeProfile()} className="-mb-4" />;
}
