"use client";

import { Skeleton } from "@openstatus/ui/components/ui/skeleton";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import dynamic from "next/dynamic";

import type { Range } from "../../../../../lib/oeffigo/availability";
import type { Outside, Target } from "../../../../../lib/oeffigo/outside";

type Locale = "de" | "en";

// recharts is the largest client dependency; the chart sits below the fold.
const OutsideChart = dynamic(
  () => import("./outside-chart").then((m) => m.OutsideChart),
  { ssr: false, loading: () => <Skeleton className="h-40 w-full" /> },
);

const copy = {
  de: {
    title: "Antwortzeiten von außen",
    hint: (regions: string) =>
      `Gemessen alle fünf Minuten aus ${regions}. Linie: Median, gestrichelt: die langsamsten 5 %.`,
    and: "und",
    checks: (ok: number, total: number) =>
      ok === total
        ? `Gerade sind alle ${total} Prüfungen von außen erfolgreich.`
        : `Gerade sind ${ok} von ${total} Prüfungen von außen erfolgreich.`,
    since: (date: string) => `Messungen von außen gibt es seit ${date}.`,
    retention: "Von außen reichen die Werte höchstens 14 Tage zurück.",
    unavailable: "Die Messung von außen ist gerade nicht erreichbar.",
    target: { api: "Schnittstelle der App", website: "Website" },
    median: "Median",
    slow: "langsamste 5 %",
    regions: { Frankfurt: "Frankfurt", Zurich: "Zürich" } as Record<
      string,
      string
    >,
  },
  en: {
    title: "Response times from outside",
    hint: (regions: string) =>
      `Measured every five minutes from ${regions}. Line: median, dashed: the slowest 5 %.`,
    and: "and",
    checks: (ok: number, total: number) =>
      ok === total
        ? `All ${total} outside checks are currently passing.`
        : `${ok} of ${total} outside checks are currently passing.`,
    since: (date: string) => `Outside measurements started on ${date}.`,
    retention: "Outside measurements go back at most 14 days.",
    unavailable: "Outside measurements are unavailable right now.",
    target: { api: "App API", website: "Website" },
    median: "Median",
    slow: "slowest 5 %",
    regions: { Frankfurt: "Frankfurt", Zurich: "Zurich" } as Record<
      string,
      string
    >,
  },
} as const;

function joinList(locale: Locale, items: string[]) {
  if (items.length < 2) return items.join("");
  return `${items.slice(0, -1).join(", ")} ${copy[locale].and} ${items.at(-1)}`;
}

export function OutsideSection({
  locale,
  range,
}: {
  locale: Locale;
  range: Range;
}) {
  const text = copy[locale];
  const { data, isError } = useQuery<Outside>({
    queryKey: ["oeffigo-outside", range],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const response = await fetch(`/api/oeffigo/outside?range=${range}`, {
        cache: "no-store",
      });
      if (!response.ok) throw new Error("outside_unavailable");
      return response.json();
    },
    refetchInterval: 120_000,
    refetchIntervalInBackground: false,
  });
  const regions = joinList(
    locale,
    (data?.checks?.regions ?? ["Frankfurt", "Zurich"]).map(
      (r) => text.regions[r] ?? r,
    ),
  );
  const unavailable = isError || data?.available === false;
  const from = data?.from ? new Date(data.from) : null;
  const fromLabel = from?.toLocaleDateString(
    locale === "de" ? "de-AT" : "en-GB",
    {
      timeZone: "Europe/Vienna",
      day: "numeric",
      month: "long",
    },
  );
  const spanStart =
    Date.now() -
    (range === "24h"
      ? 86_400_000
      : range === "7d"
        ? 7 * 86_400_000
        : 14 * 86_400_000);

  return (
    <section
      aria-labelledby="outside-title"
      className="bg-card rounded-xl border"
    >
      <div className="border-b px-5 py-4 sm:px-6">
        <h2 id="outside-title" className="text-lg font-semibold">
          {text.title}
        </h2>
        <p className="text-muted-foreground text-sm">{text.hint(regions)}</p>
      </div>
      {unavailable ? (
        <p className="text-muted-foreground px-5 py-6 text-sm sm:px-6">
          {text.unavailable}
        </p>
      ) : (
        <div className="grid divide-y md:grid-cols-2 md:divide-x md:divide-y-0">
          {(["api", "website"] as Target[]).map((id) => (
            <figure key={id} className="px-5 py-4 sm:px-6">
              <figcaption className="mb-2 text-sm font-medium">
                {text.target[id]}
              </figcaption>
              {!data ? (
                <Skeleton className="h-40 w-full" />
              ) : (
                <OutsideChart
                  series={data.series[id]}
                  locale={locale}
                  range={range}
                  labels={{ p50: text.median, p95: text.slow }}
                />
              )}
            </figure>
          ))}
        </div>
      )}
      <div className="text-muted-foreground border-t px-5 py-3 text-xs sm:px-6">
        {data?.checks
          ? `${text.checks(data.checks.ok, data.checks.total)} `
          : null}
        {from && from.getTime() > spanStart + 3_600_000 && fromLabel
          ? `${text.since(fromLabel)} `
          : null}
        {range === "30d" || range === "90d" ? text.retention : null}
      </div>
    </section>
  );
}
