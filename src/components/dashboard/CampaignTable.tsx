"use client";

import React from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Pause,
  Play,
  Search,
  X,
} from "lucide-react";
import {
  ChannelBadge,
  EmptyState,
  StatusBadge,
} from "@/components/ui/StateViews";
import {
  formatNumber,
  formatPercent,
  getCampaignAcceptanceRate,
  getCampaignReplyRate,
} from "@/lib/analytics";
import type {
  Campaign,
  CampaignChannel,
  CampaignStatus,
  SortDirection,
  SortField,
} from "@/types/analytics";

interface CampaignTableProps {
  campaigns: Campaign[];
  allCampaigns: Campaign[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: CampaignStatus | "all";
  onStatusFilterChange: (status: CampaignStatus | "all") => void;
  channelFilter: CampaignChannel | "all";
  onChannelFilterChange: (channel: CampaignChannel | "all") => void;
  sortField: SortField;
  sortDirection: SortDirection;
  onSortChange: (field: SortField) => void;
  selectedCampaignId: string | null;
  onSelectCampaign: (id: string | null) => void;
  onToggleCampaignStatus: (id: string) => void;
  onResetFilters: () => void;
}

const STATUS_TABS: { key: CampaignStatus | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "paused", label: "Paused" },
  { key: "completed", label: "Completed" },
  { key: "draft", label: "Draft" },
];

export function CampaignTable({
  campaigns,
  allCampaigns,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  channelFilter,
  onChannelFilterChange,
  sortField,
  sortDirection,
  onSortChange,
  selectedCampaignId,
  onSelectCampaign,
  onToggleCampaignStatus,
  onResetFilters,
}: CampaignTableProps) {
  const statusCounts: Record<CampaignStatus | "all", number> = {
    all: allCampaigns.length,
    active: allCampaigns.filter((c) => c.status === "active").length,
    paused: allCampaigns.filter((c) => c.status === "paused").length,
    completed: allCampaigns.filter((c) => c.status === "completed").length,
    draft: allCampaigns.filter((c) => c.status === "draft").length,
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return (
        <ArrowUpDown
          className="h-3.5 w-3.5 text-[var(--color-muted)] opacity-60"
          aria-hidden="true"
        />
      );
    }
    return sortDirection === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-[var(--color-accent)]" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[var(--color-accent)]" aria-hidden="true" />
    );
  };

  const getAriaSort = (
    field: SortField
  ): "ascending" | "descending" | "none" => {
    if (sortField !== field) return "none";
    return sortDirection === "asc" ? "ascending" : "descending";
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    statusFilter !== "all" ||
    channelFilter !== "all";

  return (
    <section
      aria-labelledby="campaigns-table-heading"
      className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-surface)] shadow-[var(--shadow-card)]"
    >
      {/* Header & Controls */}
      <div className="border-b border-[var(--color-rule)] p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2
              id="campaigns-table-heading"
              className="text-base font-semibold text-[var(--color-ink)]"
            >
              Campaigns
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-muted)]">
              Select a row to isolate funnel and time-series metrics for that sequence.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            {/* Search field */}
            <div className="relative flex-1 sm:w-64 sm:flex-initial">
              <label htmlFor="campaign-search" className="sr-only">
                Search campaigns by name, audience, or owner
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]"
                aria-hidden="true"
              />
              <input
                id="campaign-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search campaigns or owners…"
                className="input-focus-inset h-9 w-full rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] pl-9 pr-8 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] hover:bg-[var(--color-paper)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label="Clear search query"
                  className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-[var(--color-muted)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Channel filter */}
            <div>
              <label htmlFor="channel-filter" className="sr-only">
                Filter by outreach channel
              </label>
              <select
                id="channel-filter"
                value={channelFilter}
                onChange={(e) =>
                  onChannelFilterChange(
                    e.target.value as CampaignChannel | "all"
                  )
                }
                className="input-focus-inset h-9 w-full rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-ink)] hover:bg-[var(--color-paper)] sm:w-auto"
              >
                <option value="all">All channels</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="Multichannel">Multichannel</option>
                <option value="Email">Email</option>
              </select>
            </div>
          </div>
        </div>

        {/* Status Filter Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Filter campaigns by status"
            className="flex flex-wrap items-center gap-1.5"
          >
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => onStatusFilterChange(tab.key)}
                  aria-pressed={active}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                      : "border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink-2)] hover:border-[var(--color-rule-strong)] hover:text-[var(--color-ink)]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`tabular-nums rounded px-1.5 py-0.5 text-[11px] ${
                      active
                        ? "bg-[var(--color-surface)] text-[var(--color-accent)]"
                        : "bg-[var(--color-paper-2)] text-[var(--color-muted)]"
                    }`}
                  >
                    {statusCounts[tab.key]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-[var(--color-muted)]">
            <span className="tabular-nums">
              Showing {campaigns.length} of {allCampaigns.length} campaigns
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="font-medium text-[var(--color-accent)] hover:underline"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Empty search/filter state */}
      {campaigns.length === 0 ? (
        <div className="p-5">
          <EmptyState
            compact
            title="No matching campaigns"
            description="Adjust your search term, status pill, or channel filter to view campaign metrics."
            actionLabel="Clear all filters"
            onAction={onResetFilters}
          />
        </div>
      ) : (
        <>
          {/* Desktop full-width table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-rule)] bg-[var(--color-paper)] text-xs font-medium text-[var(--color-muted)]">
                  <th
                    scope="col"
                    aria-sort={getAriaSort("name")}
                    className="whitespace-nowrap px-5 py-3"
                  >
                    <button
                      type="button"
                      onClick={() => onSortChange("name")}
                      className="inline-flex items-center gap-1.5 font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                    >
                      Campaign
                      {renderSortIcon("name")}
                    </button>
                  </th>
                  <th
                    scope="col"
                    aria-sort={getAriaSort("status")}
                    className="whitespace-nowrap px-4 py-3"
                  >
                    <button
                      type="button"
                      onClick={() => onSortChange("status")}
                      className="inline-flex items-center gap-1.5 font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                    >
                      Status
                      {renderSortIcon("status")}
                    </button>
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-4 py-3 font-medium text-[var(--color-muted)]"
                  >
                    Channel
                  </th>
                  <th
                    scope="col"
                    aria-sort={getAriaSort("leadsTotal")}
                    className="whitespace-nowrap px-4 py-3 text-right"
                  >
                    <button
                      type="button"
                      onClick={() => onSortChange("leadsTotal")}
                      className="inline-flex items-center justify-end gap-1.5 font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                    >
                      Leads
                      {renderSortIcon("leadsTotal")}
                    </button>
                  </th>
                  <th
                    scope="col"
                    aria-sort={getAriaSort("invitesSent")}
                    className="whitespace-nowrap px-4 py-3 text-right"
                  >
                    <button
                      type="button"
                      onClick={() => onSortChange("invitesSent")}
                      className="inline-flex items-center justify-end gap-1.5 font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                    >
                      Invites sent
                      {renderSortIcon("invitesSent")}
                    </button>
                  </th>
                  <th
                    scope="col"
                    aria-sort={getAriaSort("acceptanceRate")}
                    className="whitespace-nowrap px-4 py-3 text-right"
                  >
                    <button
                      type="button"
                      onClick={() => onSortChange("acceptanceRate")}
                      className="inline-flex items-center justify-end gap-1.5 font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                    >
                      Acceptance
                      {renderSortIcon("acceptanceRate")}
                    </button>
                  </th>
                  <th
                    scope="col"
                    aria-sort={getAriaSort("replyRate")}
                    className="whitespace-nowrap px-4 py-3 text-right"
                  >
                    <button
                      type="button"
                      onClick={() => onSortChange("replyRate")}
                      className="inline-flex items-center justify-end gap-1.5 font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                    >
                      Reply rate
                      {renderSortIcon("replyRate")}
                    </button>
                  </th>
                  <th
                    scope="col"
                    aria-sort={getAriaSort("lastActivityIso")}
                    className="whitespace-nowrap px-4 py-3 text-right"
                  >
                    <button
                      type="button"
                      onClick={() => onSortChange("lastActivityIso")}
                      className="inline-flex items-center justify-end gap-1.5 font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                    >
                      Last activity
                      {renderSortIcon("lastActivityIso")}
                    </button>
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-5 py-3 text-right font-medium text-[var(--color-muted)]"
                  >
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-rule)]">
                {campaigns.map((campaign) => {
                  const isSelected = selectedCampaignId === campaign.id;
                  const acceptRate = getCampaignAcceptanceRate(campaign);
                  const replyRate = getCampaignReplyRate(campaign);
                  const canToggle =
                    campaign.status === "active" ||
                    campaign.status === "paused";

                  return (
                    <tr
                      key={campaign.id}
                      onClick={() =>
                        onSelectCampaign(isSelected ? null : campaign.id)
                      }
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-[var(--color-accent-soft)]/45"
                          : "hover:bg-[var(--color-paper)]"
                      }`}
                    >
                      <td className="px-5 py-3.5">
                        <div className="min-w-[180px]">
                          <p className="font-medium text-[var(--color-ink)]">
                            {campaign.name}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                            {campaign.audience} · {campaign.owner}
                          </p>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <StatusBadge status={campaign.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <ChannelBadge channel={campaign.channel} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right font-medium text-[var(--color-ink)] tabular-nums">
                        {formatNumber(campaign.leadsTotal)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right text-[var(--color-ink-2)] tabular-nums">
                        {formatNumber(campaign.invitesSent)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right tabular-nums">
                        <span className="font-medium text-[var(--color-ink)]">
                          {campaign.invitesSent > 0
                            ? formatPercent(acceptRate)
                            : "—"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right tabular-nums">
                        <span className="font-medium text-[var(--color-ink)]">
                          {campaign.accepted > 0
                            ? formatPercent(replyRate)
                            : "—"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right text-xs text-[var(--color-muted)] tabular-nums">
                        {campaign.lastActivityLabel}
                      </td>
                      <td
                        className="whitespace-nowrap px-5 py-3.5 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {canToggle ? (
                          <button
                            type="button"
                            onClick={() => onToggleCampaignStatus(campaign.id)}
                            aria-label={
                              campaign.status === "active"
                                ? `Pause ${campaign.name}`
                                : `Resume ${campaign.name}`
                            }
                            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-2.5 text-xs font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-paper-2)]"
                          >
                            {campaign.status === "active" ? (
                              <>
                                <Pause className="h-3 w-3" aria-hidden="true" />
                                Pause
                              </>
                            ) : (
                              <>
                                <Play className="h-3 w-3" aria-hidden="true" />
                                Resume
                              </>
                            )}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              onSelectCampaign(isSelected ? null : campaign.id)
                            }
                            className="inline-flex h-8 items-center rounded-md border border-[var(--color-rule)] bg-[var(--color-paper)] px-2.5 text-xs font-medium text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
                          >
                            {isSelected ? "Focused" : "Inspect"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile stacked list (no horizontal scroll overflow) */}
          <div className="divide-y divide-[var(--color-rule)] md:hidden">
            {campaigns.map((campaign) => {
              const isSelected = selectedCampaignId === campaign.id;
              const acceptRate = getCampaignAcceptanceRate(campaign);
              const replyRate = getCampaignReplyRate(campaign);
              const canToggle =
                campaign.status === "active" || campaign.status === "paused";

              return (
                <div
                  key={campaign.id}
                  className={`p-4 transition-colors ${
                    isSelected ? "bg-[var(--color-accent-soft)]/35" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onSelectCampaign(isSelected ? null : campaign.id)
                      }
                      className="min-w-0 text-left"
                    >
                      <p className="font-medium text-[var(--color-ink)]">
                        {campaign.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                        {campaign.audience}
                      </p>
                    </button>
                    <StatusBadge status={campaign.status} />
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-[var(--color-muted)]">Leads</dt>
                      <dd className="font-medium text-[var(--color-ink)] tabular-nums">
                        {formatNumber(campaign.leadsTotal)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[var(--color-muted)]">Invites</dt>
                      <dd className="font-medium text-[var(--color-ink)] tabular-nums">
                        {formatNumber(campaign.invitesSent)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[var(--color-muted)]">Accept rate</dt>
                      <dd className="font-medium text-[var(--color-ink)] tabular-nums">
                        {campaign.invitesSent > 0
                          ? formatPercent(acceptRate)
                          : "—"}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[var(--color-muted)]">Reply rate</dt>
                      <dd className="font-medium text-[var(--color-ink)] tabular-nums">
                        {campaign.accepted > 0 ? formatPercent(replyRate) : "—"}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--color-rule)] pt-2.5">
                    <div className="flex items-center gap-2">
                      <ChannelBadge channel={campaign.channel} />
                      <span className="text-xs text-[var(--color-muted)]">
                        {campaign.lastActivityLabel}
                      </span>
                    </div>

                    {canToggle && (
                      <button
                        type="button"
                        onClick={() => onToggleCampaignStatus(campaign.id)}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-2.5 text-xs font-medium text-[var(--color-ink)]"
                      >
                        {campaign.status === "active" ? (
                          <>
                            <Pause className="h-3 w-3" aria-hidden="true" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="h-3 w-3" aria-hidden="true" />
                            Resume
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
