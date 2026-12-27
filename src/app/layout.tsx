import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { cookies, headers } from "next/headers";
import { InstallWatch } from "@/components/install-app";
import { ProgressBar } from "@/components/progress";
import { WeChatGate } from "@/components/wechat-gate";
import { isWeChat, STAY_COOKIE } from "@/lib/wechat";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });

export const metadata: Metadata = {
  title: { default: "Gamespace", template: "%s | Gamespace" },
  description: "Game night, in one place.",
  robots: { index: false },
  appleWebApp: { capable: true, title: "Gamespace", statusBarStyle: "black" },
};

export const viewport: Viewport = { themeColor: "#050506", viewportFit: "cover" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const askToLeave =
    isWeChat((await headers()).get("user-agent")) && !(await cookies()).has(STAY_COOKIE);
  return (
    <html lang="en" className={`${archivo.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <ProgressBar />
        <InstallWatch />
        <WeChatGate ask={askToLeave}>{children}</WeChatGate>
      </body>
    </html>
  );
}
