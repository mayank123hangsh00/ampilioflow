"use client";

import React, { useState } from "react";
import { ArrowDownRight, Clock, Info } from "lucide-react";
import { formatNumber, formatPercent } from "@/lib/analytics";
import type { FunnelStage, FunnelStageId } from "@/types/analytics";

interface EngagementFunnelProps {
  stages: FunnelStage[];
  selectedCampaignName: string | null;
}

const STAGE_BAR_COLORS: Record<FunnelStageId, string> = {
  leads: "bg-[var(--color-ink-2)]",
  invites_sent: "bg-[var(--color-accent)]",
  accepted: "bg-[var(--color-success)]",
  messaged: "bg-[oklch(54%_0.135_195)]",
  replied: "bg-[var(--color-series-replies)]",
};

export function EngagementFunnel({
  stages,
  selectedCampaignName,
}: EngagementFunnelProps) {
  const [selectedStageId, setSelectedStageId] =
    useState<FunnelStageId>("accepted");

  const activeStage =
    stages.find((s) => s.id === selectedStageId) ?? stages[0] ?? null;

  const firstCount = stages[0]?.count ?? 0;
  const lastCount = stages[stages.length - 1]?.count ?? 0;
  const endToEndRate = firstCount > 0 ? (lastCount / firstCount) * 100 : 0;

  return (
    <section
      aria-labelledby="funnel-heading"
      className="flex h-full flex-col justify-between rounded-xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)]"
    >
      <div>
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2
              id="funnel-heading"
              className="text-base font-semibold text-[var(--color-ink)]"
            >
              Engagement Funnel
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-muted)]">
              {selectedCampaignName
                ? `Stage conversion for ${selectedCampaignName}`
                : "Lead-to-reply progression across selected campaigns"}
            </p>
          </div>
          <div className="text-right">
            <span className="block text-xs text-[var(--color-muted)]">
              End-to-end reply
            </span>
            <span className="tabular-nums text-sm font-semibold text-[var(--color-ink)]">
              {formatPercent(endToEndRate)}
            </span>
          </div>
        </div>

        {/* Interactive funnel bars */}
        <div
          className="mt-5 space-y-2.5"
          role="listbox"
          aria-label="Funnel stages"
        >
          {stages.map((stage) => {
            const isSelected = activeStage?.id === stage.id;
            const barWidthPct =
              firstCount > 0
                ? Math.max(4, Math.round((stage.count / firstCount) * 100))
                : 0;

            return (
              <button
                key={stage.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => setSelectedStageId(stage.id)}
                className={`w-full rounded-lg border p-2.5 text-left transition-colors ${
                  isSelected
                    ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)]/35"
                    : "border-transparent bg-[var(--color-paper)] hover:border-[var(--color-rule)] hover:bg-[var(--color-paper-2)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`font-medium truncate ${
                        isSelected
                          ? "text-[var(--color-accent)]"
                          : "text-[var(--color-ink)]"
                      }`}
                    >
                      {stage.label}
                    </span>
                    {stage.conversionFromPrevious !== null && (
                      <span className="hidden sm:inline-flex items-center rounded bg-[var(--color-surface)] px-1.5 py-0.5 text-[11px] text-[var(--color-muted)] border border-[var(--color-rule)] tabular-nums">
                        {formatPercent(stage.conversionFromPrevious)} step
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
                    <span className="font-semibold text-[var(--color-ink)]">
                      {formatNumber(stage.count)}
                    </span>
                    <span className="w-12 text-right text-[var(--color-muted)]">
                      {formatPercent(stage.overallRate)}
                    </span>
                  </div>
                </div>

                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--color-paper-3)]">
                  <div
                    className={`h-full rounded-full ${STAGE_BAR_COLORS[stage.id]}`}
                    style={{ width: `${barWidthPct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage detail inspector separated by hairline */}
      {activeStage && (
        <div className="mt-5 border-t border-[var(--color-rule)] pt-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-ink)]">
                <Info
                  className="h-3.5 w-3.5 text-[var(--color-accent)] shrink-0"
                  aria-hidden="true"
                />
                <span>{activeStage.label} breakdown</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--color-muted)]">
                {activeStage.description}
              </p>
            </div>
          </div>

          <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-[var(--color-rule)] pt-3 text-xs">
            <div>
              <dt className="text-[var(--color-muted)]">Step rate</dt>
              <dd className="mt-0.5 font-semibold text-[var(--color-ink)] tabular-nums">
                {activeStage.conversionFromPrevious !== null
                  ? formatPercent(activeStage.conversionFromPrevious)
                  : "Baseline"}
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1 text-[var(--color-muted)]">
                <ArrowDownRight className="h-3 w-3" aria-hidden="true" />
                Drop-off
              </dt>
              <dd className="mt-0.5 font-semibold text-[var(--color-ink)] tabular-nums">
                {formatNumber(activeStage.dropOffCount)}
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1 text-[var(--color-muted)]">
                <Clock className="h-3 w-3" aria-hidden="true" />
                Median time
              </dt>
              <dd className="mt-0.5 font-semibold text-[var(--color-ink)] tabular-nums">
                {activeStage.avgTimeLabel}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </section>
  );
}
