"use client";

import React from "react";
import { ShieldCheck, AlertTriangle } from "lucide-react";
import { ChannelBadge } from "@/components/ui/StateViews";
import type { SenderAccountHealth } from "@/types/analytics";

interface SenderHealthPanelProps {
  accounts: SenderAccountHealth[];
}

export function SenderHealthPanel({ accounts }: SenderHealthPanelProps) {
  return (
    <section
      aria-labelledby="sender-health-heading"
      className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="sender-health-heading"
            className="text-base font-semibold text-[var(--color-ink)]"
          >
            Sender Capacity & Safety Limits
          </h2>
          <p className="mt-0.5 text-xs text-[var(--color-muted)]">
            Daily invite quotas and warmup health across connected outreach seats.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-rule)] bg-[var(--color-paper)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink-2)]">
          <ShieldCheck
            className="h-3.5 w-3.5 text-[var(--color-success)]"
            aria-hidden="true"
          />
          Safety guardrails active
        </span>
      </div>

      <div className="mt-4 divide-y divide-[var(--color-rule)]">
        {accounts.map((account) => {
          const pct =
            account.dailyCap > 0
              ? Math.min(
                  100,
                  Math.round((account.dailySent / account.dailyCap) * 100)
                )
              : 0;

          return (
            <div
              key={account.id}
              className="flex flex-col gap-3 py-3.5 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-sm text-[var(--color-ink)]">
                    {account.name}
                  </span>
                  <ChannelBadge channel={account.channel} />
                  {account.status === "throttled" && (
                    <span className="inline-flex items-center gap-1 rounded bg-[var(--color-warning-soft)] px-2 py-0.5 text-xs font-medium text-[var(--color-warning)]">
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      Warmup cooldown
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                  {account.role} · Warmup score{" "}
                  <span className="font-medium text-[var(--color-ink)] tabular-nums">
                    {account.warmupScore}/100
                  </span>
                </p>
              </div>

              <div className="w-full sm:w-56">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="text-[var(--color-muted)]">Daily quota</span>
                  <span className="font-medium text-[var(--color-ink)]">
                    {account.dailySent} / {account.dailyCap} sent
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--color-paper-3)]">
                  <div
                    className={`h-full rounded-full ${
                      account.status === "throttled"
                        ? "bg-[var(--color-warning)]"
                        : "bg-[var(--color-accent)]"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
