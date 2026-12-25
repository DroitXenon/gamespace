import Link from "next/link";

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center rounded-full bg-surface px-4 font-semibold"
    >
      Back to {children}
    </Link>
  );
}
