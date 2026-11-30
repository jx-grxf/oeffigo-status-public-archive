import { cn } from "@openstatus/ui/lib/utils";
import type { Metadata } from "next";

import "./globals.css";
import LocalFont from "next/font/local";
import { NuqsAdapter } from "nuqs/adapters/next/app";

import { TailwindIndicator } from "../components/tailwind-indicator";
import { TRPCReactProvider } from "../lib/trpc/client";
import { defaultMetadata } from "./metadata";

const geistSans = LocalFont({
  src: "../../public/fonts/inter-var-latin.woff2",
  variable: "--font-geist-sans",
});
const geistMono = LocalFont({
  src: "../../public/fonts/ibm-plex-mono-400-latin.woff2",
  variable: "--font-geist-mono",
});

export const metadata: Metadata = defaultMetadata;

// export const dynamic = "error";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" suppressHydrationWarning>
      <body
        className={cn(geistSans.variable, geistMono.variable, "antialiased")}
      >
        <NuqsAdapter>
          <TRPCReactProvider>
            {children}
            <TailwindIndicator />
          </TRPCReactProvider>
        </NuqsAdapter>
      </body>
    </html>
  );
}
