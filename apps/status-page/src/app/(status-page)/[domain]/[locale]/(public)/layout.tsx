import {
  StatusPageMain,
  StatusPageShell,
} from "@openstatus/ui/components/blocks/status-page-shell";
import { Suspense } from "react";

import { EmbedShell } from "../../../../../components/layout/embed-shell";
import { Footer } from "../../../../../components/nav/footer";
import { Header } from "../../../../../components/nav/header";
import { isWinterSeason } from "../../../../../lib/oeffigo/season";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense>
      <EmbedShell>
        <StatusPageShell className="gap-0 overflow-x-clip group-data-[embed=true]/embed:min-h-0">
          {/* Solid instead of a blurred glass bar: no repaint of the page under it while scrolling. */}
          <Header
            className="bg-background sticky top-0 z-30 w-full border-b"
            winter={isWinterSeason(new Date())}
          />
          <StatusPageMain className="relative max-w-6xl px-4 py-0 group-data-[embed=true]/embed:mx-0 group-data-[embed=true]/embed:max-w-none sm:px-6">
            {children}
          </StatusPageMain>
          <Footer className="mt-16 w-full border-t" />
        </StatusPageShell>
      </EmbedShell>
    </Suspense>
  );
}
