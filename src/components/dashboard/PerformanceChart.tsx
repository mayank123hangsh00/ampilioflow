"use client";

import React, { useState, useSyncExternalStore } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart2, LineChart as LineChartIcon } from "lucide-react";
import { DATE_RANGE_OPTIONS, formatNumber, formatPercent } from "@/lib/analytics";
import type {
  DailyPerformancePoint,
  DateRangeKey,
  PerformanceMetricKey,
} from "@/types/analytics";

interface PerformanceChartProps {
  data: DailyPerformancePoint[];
  dateRange: DateRangeKey;
  onChangeDateRange: (range: DateRangeKey) => void;
  selectedMetric: PerformanceMetricKey;
  onChangeMetric: (metric: PerformanceMetricKey) => void;
  selectedCampaignName: string | null;
}

interface CustomTooltipPayloadItem {
  dataKey?: string;
  name?: string;
  value?: number;
  color?: string;
  payload?: DailyPerformancePoint;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
  label?: string;
}

function ChartTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  const acceptPct =
    point.invitesSent > 0 ? (point.accepted / point.invitesSent) * 100 : 0;
  const replyPct =
    point.accepted > 0 ? (point.replies / point.accepted) * 100 : 0;

  return (
    <div
      className="rounded-lg border border-[var(--color-rule)] bg-[var(--color-surface)] p-3 text-xs shadow-[var(--shadow-popover)]"
      role="status"
    >
      <p className="font-semibold text-[var(--color-ink)]">
        {point.label} ({point.date})
      </p>
      <div className="mt-2 space-y-1.5 tabular-nums">
        <div className="flex items-center justify-between gap-5">
          <span className="flex items-center gap-1.5 text-[var(--color-ink-2)]">
            <span
              className="h-2 w-2 rounded-full bg-[var(--color-series-invites)]"
              aria-hidden="true"
            />
            Invites sent
          </span>
          <span className="font-medium text-[var(--color-ink)]">
            {formatNumber(point.invitesSent)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-5">
          <span className="flex items-center gap-1.5 text-[var(--color-ink-2)]">
            <span
              className="h-2 w-2 rounded-full bg-[var(--color-series-accepted)]"
              aria-hidden="true"
            />
            Accepted
          </span>
          <span className="font-medium text-[var(--color-ink)]">
            {formatNumber(point.accepted)} ({formatPercent(acceptPct)})
          </span>
        </div>
        <div className="flex items-center justify-between gap-5">
          <span className="flex items-center gap-1.5 text-[var(--color-ink-2)]">
            <span
              className="h-2 w-2 rounded-full bg-[var(--color-series-replies)]"
              aria-hidden="true"
            />
            Replies
          </span>
          <span className="font-medium text-[var(--color-ink)]">
            {formatNumber(point.replies)} ({formatPercent(replyPct)})
          </span>
        </div>
      </div>
    </div>
  );
}

const METRIC_OPTIONS: {
  key: PerformanceMetricKey;
  label: string;
  swatchClass?: string;
}[] = [
  { key: "all", label: "All series" },
  {
    key: "invitesSent",
    label: "Invites",
    swatchClass: "bg-[var(--color-series-invites)]",
  },
  {
    key: "accepted",
    label: "Accepted",
    swatchClass: "bg-[var(--color-series-accepted)]",
  },
  {
    key: "replies",
    label: "Replies",
    swatchClass: "bg-[var(--color-series-replies)]",
  },
];

const emptySubscribe = () => () => {};

export function PerformanceChart({
  data,
  dateRange,
  onChangeDateRange,
  selectedMetric,
  onChangeMetric,
  selectedCampaignName,
}: PerformanceChartProps) {
  const [chartType, setChartType] = useState<"area" | "bar">("area");
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const showInvites =
    selectedMetric === "all" || selectedMetric === "invitesSent";
  const showAccepted =
    selectedMetric === "all" || selectedMetric === "accepted";
  const showReplies = selectedMetric === "all" || selectedMetric === "replies";

  const tickInterval =
    dateRange === "7d"
      ? 0
      : dateRange === "14d"
      ? 1
      : dateRange === "30d"
      ? 4
      : 13;

  return (
    <section
      aria-labelledby="performance-chart-heading"
      className="flex h-full flex-col justify-between rounded-xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)]"
    >
      {/* Top controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2
            id="performance-chart-heading"
            className="text-base font-semibold text-[var(--color-ink)]"
          >
            Campaign Performance
          </h2>
          <p className="mt-0.5 text-xs text-[var(--color-muted)]">
            {selectedCampaignName
              ? `Daily outreach activity for ${selectedCampaignName}`
              : "Daily invites, acceptances, and prospect replies"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Date range selector */}
          <div
            role="group"
            aria-label="Select date range"
            className="inline-flex rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] p-0.5"
          >
            {DATE_RANGE_OPTIONS.map((opt) => {
              const active = dateRange === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => onChangeDateRange(opt.key)}
                  aria-pressed={active}
                  className={`h-7 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? "bg-[var(--color-surface)] text-[var(--color-ink)] shadow-[var(--shadow-card)]"
                      : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                  }`}
                >
                  {opt.key.toUpperCase()}
                </button>
              );
            })}
          </div>

          {/* Chart mode toggle */}
          <div
            role="group"
            aria-label="Chart visualization type"
            className="inline-flex rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] p-0.5"
          >
            <button
              type="button"
              onClick={() => setChartType("area")}
              aria-pressed={chartType === "area"}
              aria-label="Line area chart"
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                chartType === "area"
                  ? "bg-[var(--color-surface)] text-[var(--color-ink)] shadow-[var(--shadow-card)]"
                  : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
              }`}
            >
              <LineChartIcon className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setChartType("bar")}
              aria-pressed={chartType === "bar"}
              aria-label="Bar chart"
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                chartType === "bar"
                  ? "bg-[var(--color-surface)] text-[var(--color-ink)] shadow-[var(--shadow-card)]"
                  : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
              }`}
            >
              <BarChart2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Series selector / legend */}
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {METRIC_OPTIONS.map((opt) => {
          const active = selectedMetric === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => onChangeMetric(opt.key)}
              aria-pressed={active}
              className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors ${
                active
                  ? "border-[var(--color-accent)]/40 bg-[var(--color-accent-soft)]/50 text-[var(--color-ink)]"
                  : "border-[var(--color-rule)] bg-[var(--color-surface)] text-[var(--color-muted)] hover:text-[var(--color-ink)]"
              }`}
            >
              {opt.swatchClass && (
                <span
                  className={`h-2 w-2 rounded-full ${opt.swatchClass}`}
                  aria-hidden="true"
                />
              )}
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Chart Canvas */}
      <div className="mt-4 h-[320px] w-full min-w-0">
        {!mounted ? (
          <div className="flex h-full flex-col justify-between rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)]/50 p-4">
            <div className="border-b border-[var(--color-rule)]/70 pb-12" />
            <div className="border-b border-[var(--color-rule)]/70 pb-12" />
            <div className="border-b border-[var(--color-rule)]/70 pb-12" />
            <div className="flex items-center justify-between text-xs text-[var(--color-muted)]">
              <span>Preparing chart…</span>
            </div>
          </div>
        ) : data.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-[var(--color-rule)] text-xs text-[var(--color-muted)]">
            No daily activity in the selected window.
          </div>
        ) : (
          <ResponsiveContainer
            width="100%"
            height={320}
            minWidth={0}
          >
            {chartType === "area" ? (
              <AreaChart
                id="performance-area-chart"
                data={data}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="fillInvites" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="var(--color-series-invites)"
                      stopOpacity={0.16}
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--color-series-invites)"
                      stopOpacity={0.01}
                    />
                  </linearGradient>
                  <linearGradient id="fillAccepted" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="var(--color-series-accepted)"
                      stopOpacity={0.14}
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--color-series-accepted)"
                      stopOpacity={0.01}
                    />
                  </linearGradient>
                  <linearGradient id="fillReplies" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="var(--color-series-replies)"
                      stopOpacity={0.14}
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--color-series-replies)"
                      stopOpacity={0.01}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  vertical={false}
                  stroke="var(--color-rule)"
                  strokeWidth={1}
                />
                <XAxis
                  dataKey="label"
                  interval={tickInterval}
                  axisLine={{ stroke: "var(--color-rule)" }}
                  tickLine={false}
                  tick={{ fill: "var(--color-muted)", fontSize: 11 }}
                  dy={6}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                  domain={[0, "auto"]}
                  tick={{ fill: "var(--color-muted)", fontSize: 11 }}
                />
                <Tooltip content={<ChartTooltip />} />
                {showInvites && (
                  <Area
                    type="monotone"
                    dataKey="invitesSent"
                    name="Invites Sent"
                    stroke="var(--color-series-invites)"
                    strokeWidth={2}
                    fill="url(#fillInvites)"
                    isAnimationActive={false}
                  />
                )}
                {showAccepted && (
                  <Area
                    type="monotone"
                    dataKey="accepted"
                    name="Accepted"
                    stroke="var(--color-series-accepted)"
                    strokeWidth={2}
                    fill="url(#fillAccepted)"
                    isAnimationActive={false}
                  />
                )}
                {showReplies && (
                  <Area
                    type="monotone"
                    dataKey="replies"
                    name="Replies"
                    stroke="var(--color-series-replies)"
                    strokeWidth={2}
                    fill="url(#fillReplies)"
                    isAnimationActive={false}
                  />
                )}
              </AreaChart>
            ) : (
              <BarChart
                id="performance-bar-chart"
                data={data}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="var(--color-rule)"
                  strokeWidth={1}
                />
                <XAxis
                  dataKey="label"
                  interval={tickInterval}
                  axisLine={{ stroke: "var(--color-rule)" }}
                  tickLine={false}
                  tick={{ fill: "var(--color-muted)", fontSize: 11 }}
                  dy={6}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                  domain={[0, "auto"]}
                  tick={{ fill: "var(--color-muted)", fontSize: 11 }}
                />
                <Tooltip content={<ChartTooltip />} />
                {showInvites && (
                  <Bar
                    dataKey="invitesSent"
                    name="Invites Sent"
                    fill="var(--color-series-invites)"
                    radius={[2, 2, 0, 0]}
                    maxBarSize={18}
                    isAnimationActive={false}
                  />
                )}
                {showAccepted && (
                  <Bar
                    dataKey="accepted"
                    name="Accepted"
                    fill="var(--color-series-accepted)"
                    radius={[2, 2, 0, 0]}
                    maxBarSize={18}
                    isAnimationActive={false}
                  />
                )}
                {showReplies && (
                  <Bar
                    dataKey="replies"
                    name="Replies"
                    fill="var(--color-series-replies)"
                    radius={[2, 2, 0, 0]}
                    maxBarSize={18}
                    isAnimationActive={false}
                  />
                )}
              </BarChart>
            )}
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
