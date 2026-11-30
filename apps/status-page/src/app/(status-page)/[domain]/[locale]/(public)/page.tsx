import type { Metadata } from "next";
import type { SearchParams } from "nuqs/server";

import { readStatus } from "../../../../../lib/oeffigo/collector";
import type { StatusData } from "../../../../../lib/oeffigo/model";
import { Client } from "./client";
import { embedSearchParamsCache } from "./search-params";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}): Promise<Metadata> {
  const { embed } = await embedSearchParamsCache.parse(searchParams);
  if (embed.mode) {
    return { robots: { index: false, follow: false } };
  }
  return {};
}

// NOTE: if we ever add a server component that reads embed state without
// receiving `searchParams` as a prop, populate the cache here:
//   await embedSearchParamsCache.parse(searchParams);
// `generateMetadata` already parses per-request, so the client tree doesn't
// need it for SSR correctness (nuqs reads the URL directly on both sides).
// The answer is in the HTML: without it, phones showed a skeleton until the
// scripts had loaded and the first status request came back.
export default async function Page() {
  const now = Date.now();
  let initial: StatusData | undefined;
  try {
    initial = await readStatus("24h");
  } catch {
    // The client asks again and shows its own error.
  }
  return <Client initial={initial ? { data: initial, at: now } : undefined} />;
}
