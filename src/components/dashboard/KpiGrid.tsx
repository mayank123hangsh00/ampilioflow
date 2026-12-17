"use client";

import React from "react";
import {
  CheckCircle2,
  MessageSquareText,
  Send,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";
import { formatNumber, formatPercent } from "@/lib/analytics";
import type {
  DateRangeKey,
  KpiSummary,
  PerformanceMetricKey,
} from "@/types/analytics";

interface KpiGridProps {
  summary: KpiSummary;
  dateRange: DateRangeKey;
  selectedMetric: PerformanceMetricKey;
  onSelectMetric: (metric: PerformanceMetricKey) => void;
}

interface KpiCardConfig {
  id: string;
  title: string;
  value: string;
  deltaText: string;
  isPositive: boolean;
  contextLine: string;
  icon: React.ComponentType<{ className?: string }>;
  metricKey?: PerformanceMetricKey;
}

export function KpiGrid({
  summary,
  dateRange,
  selectedMetric,
  onSelectMetric,
}: KpiGridProps) {
  const rangeLabel =
    dateRange === "7d"
      ? "vs prior 7 days"
      : dateRange === "14d"
      ? "vs prior 14 days"
      : dateRange === "30d"
      ? "vs prior 30 days"
      : "vs baseline period";

  const cards: KpiCardConfig[] = [
    {
      id: "total-leads",
      title: "Total Leads",
      value: formatNumber(summary.totalLeads),
      deltaText: `${summary.leadsDeltaPct >= 0 ? "+" : ""}${summary.leadsDeltaPct.toFixed(1)}%`,
      isPositive: summary.leadsDeltaPct >= 0,
      contextLine: rangeLabel,
      icon: Users,
    },
    {
      id: "invites-sent",
      title: "Invites Sent",
      value: formatNumber(summary.invitesSent),
      deltaText: `${summary.invitesDeltaPct >= 0 ? "+" : ""}${summary.invitesDeltaPct.toFixed(1)}%`,
      isPositive: summary.invitesDeltaPct >= 0,
      contextLine: rangeLabel,
      icon: Send,
      metricKey: "invitesSent",
    },
    {
      id: "acceptance-rate",
      title: "Acceptance Rate",
      value: formatPercent(summary.acceptanceRate),
      deltaText: `${summary.acceptanceDeltaPts >= 0 ? "+" : ""}${summary.acceptanceDeltaPts.toFixed(1)} pts`,
      isPositive: summary.acceptanceDeltaPts >= 0,
      contextLine: `${formatNumber(summary.acceptedCount)} accepted`,
      icon: CheckCircle2,
      metricKey: "accepted",
    },
    {
      id: "reply-rate",
      title: "Reply Rate",
      value: formatPercent(summary.replyRate),
      deltaText: `${summary.replyDeltaPts >= 0 ? "+" : ""}${summary.replyDeltaPts.toFixed(1)} pts`,
      isPositive: summary.replyDeltaPts >= 0,
      contextLine: `${formatNumber(summary.repliesCount)} replies`,
      icon: MessageSquareText,
      metricKey: "replies",
    },
  ];

  return (
    <section aria-label="Key performance indicators">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          const isChartLinked = Boolean(card.metricKey);
          const isMetricActive =
            card.metricKey !== undefined && selectedMetric === card.metricKey;

          const cardInner = (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-[var(--color-muted)]">
                  {card.title}
                </span>
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isMetricActive
                      ? "text-[var(--color-accent)]"
                      : "text-[var(--color-muted)]"
                  }`}
                  aria-hidden="true"
                />
              </div>

              <div className="mt-3 flex items-baseline justify-between gap-2">
                <span className="tabular-nums text-2xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-[28px]">
                  {card.value}
                </span>
              </div>

              <div className="mt-3 flex items-center gap-2 text-xs">
                <span
                  className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-medium tabular-nums ${
                    card.isPositive
                      ? "bg-[var(--color-success-soft)] text-[var(--color-success)]"
                      : "bg-[var(--color-error-soft)] text-[var(--color-error)]"
                  }`}
                >
                  {card.isPositive ? (
                    <TrendingUp className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <TrendingDown className="h-3 w-3" aria-hidden="true" />
                  )}
                  {card.deltaText}
                </span>
                <span className="truncate text-[var(--color-muted)] tabular-nums">
                  {card.contextLine}
                </span>
              </div>
            </>
          );

          if (isChartLinked && card.metricKey) {
            const metricToToggle = card.metricKey;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() =>
                  onSelectMetric(
                    selectedMetric === metricToToggle ? "all" : metricToToggle
                  )
                }
                aria-pressed={isMetricActive}
                title={`Click to ${isMetricActive ? "show all series" : `focus chart on ${card.title}`}`}
                className={`w-full rounded-xl border p-5 text-left shadow-[var(--shadow-card)] transition-colors ${
                  isMetricActive
                    ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)]/35"
                    : "border-[var(--color-rule)] bg-[var(--color-surface)] hover:border-[var(--color-rule-strong)]"
                }`}
              >
                {cardInner}
              </button>
            );
          }

          return (
            <div
              key={card.id}
              className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)]"
            >
              {cardInner}
            </div>
          );
        })}
      </div>
    </section>
  );
}
