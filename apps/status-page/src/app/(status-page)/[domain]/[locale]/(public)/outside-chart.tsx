"use client";

import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@openstatus/ui/components/ui/chart";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import type { Range } from "../../../../../lib/oeffigo/availability";
import type { LatencyPoint } from "../../../../../lib/oeffigo/outside";

type Locale = "de" | "en";

function tickLabel(locale: Locale, range: Range, t: number) {
  const options: Intl.DateTimeFormatOptions =
    range === "24h"
      ? { hour: "2-digit", minute: "2-digit" }
      : { day: "numeric", month: "numeric" };
  return new Date(t).toLocaleString(locale === "de" ? "de-AT" : "en-GB", {
    timeZone: "Europe/Vienna",
    ...options,
  });
}

export function OutsideChart({
  series,
  locale,
  range,
  labels,
}: {
  series: LatencyPoint[];
  locale: Locale;
  range: Range;
  labels: { p50: string; p95: string };
}) {
  const config = {
    p50: { label: labels.p50, color: "var(--foreground)" },
    p95: { label: labels.p95, color: "var(--muted-foreground)" },
  } satisfies ChartConfig;
  return (
    <ChartContainer config={config} className="h-40 w-full">
      <LineChart
        data={series}
        margin={{ left: 0, right: 8, top: 4, bottom: 0 }}
      >
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="t"
          type="number"
          scale="time"
          domain={["dataMin", "dataMax"]}
          tickLine={false}
          axisLine={false}
          minTickGap={32}
          tickFormatter={(t: number) => tickLabel(locale, range, t)}
          className="font-mono text-[10px]"
        />
        <YAxis
          width={44}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v: number) => `${v} ms`}
          className="font-mono text-[10px]"
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(_, payload) =>
                tickLabel(locale, "24h", Number(payload?.[0]?.payload?.t)) +
                (range === "24h"
                  ? ""
                  : `, ${tickLabel(locale, "7d", Number(payload?.[0]?.payload?.t))}`)
              }
              formatter={(value, name) => (
                <span className="flex w-full justify-between gap-4">
                  <span>{config[name as "p50" | "p95"]?.label}</span>
                  <span className="font-mono tabular-nums">{value} ms</span>
                </span>
              )}
            />
          }
        />
        <Line
          dataKey="p95"
          stroke="var(--color-p95)"
          strokeDasharray="3 3"
          dot={false}
          strokeWidth={1}
          isAnimationActive={false}
          connectNulls={false}
        />
        <Line
          dataKey="p50"
          stroke="var(--color-p50)"
          dot={false}
          strokeWidth={1.5}
          isAnimationActive={false}
          connectNulls={false}
        />
      </LineChart>
    </ChartContainer>
  );
}
