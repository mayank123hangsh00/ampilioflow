"use client";

import React from "react";
import { AlertCircle, Inbox, RefreshCw, RotateCcw } from "lucide-react";
import type { CampaignChannel, CampaignStatus } from "@/types/analytics";

export function StatusBadge({ status }: { status: CampaignStatus }) {
  const styles: Record<CampaignStatus, string> = {
    active:
      "bg-[var(--color-success-soft)] text-[var(--color-success)] border-[var(--color-success)]/20",
    paused:
      "bg-[var(--color-warning-soft)] text-[var(--color-warning)] border-[var(--color-warning)]/20",
    completed:
      "bg-[var(--color-accent-soft)] text-[var(--color-accent)] border-[var(--color-accent)]/20",
    draft:
      "bg-[var(--color-paper-2)] text-[var(--color-muted)] border-[var(--color-rule)]",
  };

  const labels: Record<CampaignStatus, string> = {
    active: "Active",
    paused: "Paused",
    completed: "Completed",
    draft: "Draft",
  };

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium leading-5 ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

export function ChannelBadge({ channel }: { channel: CampaignChannel }) {
  return (
    <span className="inline-flex items-center rounded-md border border-[var(--color-rule)] bg-[var(--color-paper)] px-2 py-0.5 text-xs font-medium text-[var(--color-ink-2)]">
      {channel}
    </span>
  );
}

export function DashboardSkeleton() {
  return (
    <div
      className="space-y-6"
      aria-busy="true"
      aria-label="Loading campaign analytics"
    >
      {/* KPI row skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)]"
          >
            <div className="flex items-center justify-between">
              <div className="skeleton-shimmer h-3.5 w-24 rounded" />
              <div className="skeleton-shimmer h-4 w-4 rounded" />
            </div>
            <div className="skeleton-shimmer mt-4 h-8 w-28 rounded" />
            <div className="skeleton-shimmer mt-3 h-3.5 w-36 rounded" />
          </div>
        ))}
      </div>

      {/* Funnel + Chart skeleton */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] lg:col-span-5">
          <div className="skeleton-shimmer h-5 w-40 rounded" />
          <div className="skeleton-shimmer mt-2 h-3.5 w-56 rounded" />
          <div className="mt-6 space-y-4">
            {[100, 82, 54, 44, 24].map((w, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between">
                  <div className="skeleton-shimmer h-3.5 w-28 rounded" />
                  <div className="skeleton-shimmer h-3.5 w-16 rounded" />
                </div>
                <div
                  className="skeleton-shimmer h-8 rounded-md"
                  style={{ width: `${w}%` }}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="skeleton-shimmer h-5 w-44 rounded" />
              <div className="skeleton-shimmer mt-2 h-3.5 w-64 rounded" />
            </div>
            <div className="skeleton-shimmer h-9 w-52 rounded-lg" />
          </div>
          <div className="skeleton-shimmer mt-6 h-[290px] w-full rounded-lg" />
        </div>
      </div>

      {/* Table skeleton */}
      <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="skeleton-shimmer h-5 w-36 rounded" />
          <div className="skeleton-shimmer h-9 w-64 rounded-lg" />
        </div>
        <div className="mt-5 space-y-3">
          {[0, 1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="flex items-center justify-between border-t border-[var(--color-rule)] pt-3"
            >
              <div className="skeleton-shimmer h-4 w-48 rounded" />
              <div className="skeleton-shimmer h-4 w-16 rounded" />
              <div className="skeleton-shimmer hidden h-4 w-20 rounded sm:block" />
              <div className="skeleton-shimmer hidden h-4 w-20 rounded md:block" />
              <div className="skeleton-shimmer h-4 w-16 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border border-[var(--color-rule)] bg-[var(--color-surface)] text-center ${
        compact ? "px-6 py-10" : "px-6 py-16"
      }`}
      role="status"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-muted)]">
        <Inbox className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-[var(--color-ink)]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-[var(--color-muted)]">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3.5 text-sm font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-paper-2)] active:translate-y-px"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          {actionLabel}
        </button>
      )}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry: () => void;
}

export function ErrorState({
  title = "Unable to load campaign metrics",
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-xl border border-[var(--color-error)]/25 bg-[var(--color-surface)] px-6 py-16 text-center shadow-[var(--shadow-card)]"
      role="alert"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--color-error-soft)] text-[var(--color-error)]">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-[var(--color-ink)]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-[var(--color-muted)]">
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--color-accent)] px-4 text-sm font-medium text-[var(--color-accent-ink)] transition-colors hover:bg-[var(--color-accent-hover)] active:translate-y-px"
      >
        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
        Retry sync
      </button>
    </div>
  );
}
