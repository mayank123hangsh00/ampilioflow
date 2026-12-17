"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Download,
  Menu,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { CampaignTable } from "@/components/dashboard/CampaignTable";
import { EngagementFunnel } from "@/components/dashboard/EngagementFunnel";
import { KpiGrid } from "@/components/dashboard/KpiGrid";
import { PerformanceChart } from "@/components/dashboard/PerformanceChart";
import { SenderHealthPanel } from "@/components/dashboard/SenderHealthPanel";
import {
  DashboardSkeleton,
  EmptyState,
  ErrorState,
} from "@/components/ui/StateViews";
import { MOCK_CAMPAIGNS, SENDER_ACCOUNTS } from "@/data/mockAnalytics";
import {
  aggregateDailySeries,
  computeEngagementFunnel,
  computeKpiSummary,
  getCampaignAcceptanceRate,
  getCampaignReplyRate,
  sortCampaigns,
} from "@/lib/analytics";
import type {
  Campaign,
  CampaignChannel,
  CampaignStatus,
  DashboardDataMode,
  DateRangeKey,
  PerformanceMetricKey,
  SidebarNavId,
  SortDirection,
  SortField,
} from "@/types/analytics";

const VIEW_META: Record<
  SidebarNavId,
  { title: string; subtitle: string }
> = {
  analytics: {
    title: "Campaign Analytics",
    subtitle:
      "Track outbound volume, lead-to-reply conversion, and sequence health.",
  },
  campaigns: {
    title: "Campaigns",
    subtitle:
      "Search, sort, and manage active outreach sequences across channels.",
  },
  funnel: {
    title: "Engagement Funnel",
    subtitle:
      "Inspect step-by-step drop-off from enrolled prospects to prospect replies.",
  },
  activity: {
    title: "Sequence Monitor",
    subtitle:
      "Review daily outreach pacing alongside connected sender quota capacity.",
  },
  senders: {
    title: "Sender Health",
    subtitle:
      "Monitor warmup scores, safety guardrails, and daily invite limits.",
  },
  settings: {
    title: "Workspace",
    subtitle:
      "Configure demo data states, reset local edits, and review workspace details.",
  },
};

export function AnalyticsDashboard() {
  const [campaigns, setCampaigns] = useState<Campaign[]>(MOCK_CAMPAIGNS);
  const [activeNav, setActiveNav] = useState<SidebarNavId>("analytics");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [dateRange, setDateRange] = useState<DateRangeKey>("30d");
  const [selectedMetric, setSelectedMetric] =
    useState<PerformanceMetricKey>("all");
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(
    null
  );

  // Table search, filters & sorting
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<CampaignStatus | "all">(
    "all"
  );
  const [channelFilter, setChannelFilter] = useState<CampaignChannel | "all">(
    "all"
  );
  const [sortField, setSortField] = useState<SortField>("invitesSent");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  // UI data states: ready | loading | empty | error
  const [dataMode, setDataMode] = useState<DashboardDataMode>("ready");
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeCampaignsCount = useMemo(
    () => campaigns.filter((c) => c.status === "active").length,
    [campaigns]
  );

  const selectedCampaign = useMemo(
    () => campaigns.find((c) => c.id === selectedCampaignId) ?? null,
    [campaigns, selectedCampaignId]
  );

  const scopedCampaigns = useMemo(
    () => (selectedCampaign ? [selectedCampaign] : campaigns),
    [campaigns, selectedCampaign]
  );

  const kpiSummary = useMemo(
    () => computeKpiSummary(scopedCampaigns, dateRange),
    [scopedCampaigns, dateRange]
  );

  const funnelStages = useMemo(
    () => computeEngagementFunnel(scopedCampaigns, dateRange),
    [scopedCampaigns, dateRange]
  );

  const dailySeries = useMemo(
    () => aggregateDailySeries(scopedCampaigns, dateRange),
    [scopedCampaigns, dateRange]
  );

  const filteredAndSortedCampaigns = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = campaigns.filter((cmp) => {
      if (statusFilter !== "all" && cmp.status !== statusFilter) return false;
      if (channelFilter !== "all" && cmp.channel !== channelFilter)
        return false;
      if (query.length > 0) {
        const haystack =
          `${cmp.name} ${cmp.audience} ${cmp.owner} ${cmp.channel}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    return sortCampaigns(filtered, sortField, sortDirection);
  }, [campaigns, searchQuery, statusFilter, channelFilter, sortField, sortDirection]);

  const handleSortChange = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection(field === "name" || field === "status" ? "asc" : "desc");
    }
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setChannelFilter("all");
  };

  const handleToggleCampaignStatus = (id: string) => {
    setCampaigns((prev) =>
      prev.map((cmp) => {
        if (cmp.id !== id) return cmp;
        const nextStatus: CampaignStatus =
          cmp.status === "active" ? "paused" : "active";
        return {
          ...cmp,
          status: nextStatus,
          lastActivityLabel: "Just now",
          lastActivityIso: "2026-12-17T13:55:00+05:30",
        };
      })
    );
  };

  const triggerSimulatedRefresh = () => {
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
    }
    setDataMode("loading");
    refreshTimerRef.current = setTimeout(() => {
      setDataMode("ready");
    }, 600);
  };

  const handleExportCsv = () => {
    const header = [
      "Campaign",
      "Audience",
      "Status",
      "Channel",
      "Owner",
      "Leads",
      "Invites Sent",
      "Accepted",
      "Acceptance Rate (%)",
      "Replies",
      "Reply Rate (%)",
    ].join(",");

    const rows = filteredAndSortedCampaigns.map((cmp) =>
      [
        `"${cmp.name.replaceAll('"', '""')}"`,
        `"${cmp.audience.replaceAll('"', '""')}"`,
        cmp.status,
        cmp.channel,
        `"${cmp.owner}"`,
        cmp.leadsTotal,
        cmp.invitesSent,
        cmp.accepted,
        getCampaignAcceptanceRate(cmp).toFixed(1),
        cmp.replied,
        getCampaignReplyRate(cmp).toFixed(1),
      ].join(",")
    );

    const csvContent = [header, ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ampilio-campaigns-${dateRange}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const currentMeta = VIEW_META[activeNav];

  return (
    <div className="flex min-h-dvh w-full bg-[var(--color-paper)] text-[var(--color-ink)]">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        activeCampaignCount={activeCampaignsCount}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-30 border-b border-[var(--color-rule)] bg-[var(--color-surface)]/95 backdrop-blur-xs">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--color-rule)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:bg-[var(--color-paper-2)] lg:hidden"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="min-w-0">
                <h1 className="truncate text-lg font-semibold tracking-tight text-[var(--color-ink)] sm:text-xl">
                  {currentMeta.title}
                </h1>
                <p className="hidden truncate text-xs text-[var(--color-muted)] sm:block">
                  {currentMeta.subtitle}
                </p>
              </div>
            </div>

            {/* Header actions & state simulator */}
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Preview dashboard data state"
                className="hidden items-center rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] p-0.5 sm:inline-flex"
              >
                {(
                  [
                    { id: "ready", label: "Live" },
                    { id: "loading", label: "Loading" },
                    { id: "empty", label: "Empty" },
                    { id: "error", label: "Error" },
                  ] as const
                ).map((mode) => {
                  const active = dataMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setDataMode(mode.id)}
                      aria-pressed={active}
                      className={`h-7 rounded-md px-2.5 text-xs font-medium transition-colors ${
                        active
                          ? "bg-[var(--color-surface)] text-[var(--color-ink)] shadow-[var(--shadow-card)]"
                          : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                      }`}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={triggerSimulatedRefresh}
                aria-label="Refresh analytics data"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-paper-2)] active:translate-y-px"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${
                    dataMode === "loading" ? "animate-spin" : ""
                  }`}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>

              <button
                type="button"
                onClick={handleExportCsv}
                disabled={dataMode !== "ready" || filteredAndSortedCampaigns.length === 0}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-3.5 text-xs font-medium text-[var(--color-accent-ink)] transition-colors hover:bg-[var(--color-accent-hover)] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {/* Mobile state preview selector */}
          <div className="mb-4 flex items-center justify-between gap-2 sm:hidden">
            <span className="text-xs font-medium text-[var(--color-muted)]">
              State view
            </span>
            <div
              role="group"
              aria-label="Preview dashboard data state on mobile"
              className="inline-flex rounded-lg border border-[var(--color-rule)] bg-[var(--color-surface)] p-0.5"
            >
              {(["ready", "loading", "empty", "error"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setDataMode(mode)}
                  aria-pressed={dataMode === mode}
                  className={`h-7 rounded-md px-2 text-xs font-medium capitalize ${
                    dataMode === mode
                      ? "bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                      : "text-[var(--color-muted)]"
                  }`}
                >
                  {mode === "ready" ? "Live" : mode}
                </button>
              ))}
            </div>
          </div>

          {/* Active campaign isolation banner */}
          {dataMode === "ready" && selectedCampaign && (
            <div
              className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-accent)]/30 bg-[var(--color-accent-soft)]/50 px-4 py-3 text-sm"
              role="status"
            >
              <div className="flex items-center gap-2 min-w-0">
                <SlidersHorizontal
                  className="h-4 w-4 shrink-0 text-[var(--color-accent)]"
                  aria-hidden="true"
                />
                <span className="truncate text-[var(--color-ink)]">
                  Scoped to{" "}
                  <strong className="font-semibold">
                    {selectedCampaign.name}
                  </strong>{" "}
                  ({selectedCampaign.channel})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCampaignId(null)}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--color-accent)]/30 bg-[var(--color-surface)] px-2.5 text-xs font-medium text-[var(--color-accent)] hover:bg-[var(--color-paper)]"
              >
                <X className="h-3 w-3" aria-hidden="true" />
                Clear selection
              </button>
            </div>
          )}

          {/* Data states: Loading, Empty, Error, Ready */}
          {dataMode === "loading" ? (
            <DashboardSkeleton />
          ) : dataMode === "error" ? (
            <ErrorState
              title="Analytics sync interrupted"
              message="The simulated telemetry endpoint timed out while aggregating daily sequence counts. Retry to restore your workspace view."
              onRetry={triggerSimulatedRefresh}
            />
          ) : dataMode === "empty" ? (
            <EmptyState
              title="No campaign telemetry yet"
              description="Connect a sender seat or launch your first outreach sequence to track leads, invites, acceptances, and replies."
              actionLabel="Restore sample campaigns"
              onAction={() => setDataMode("ready")}
            />
          ) : (
            <div className="space-y-6">
              {/* Overview / Analytics View */}
              {activeNav === "analytics" && (
                <>
                  <KpiGrid
                    summary={kpiSummary}
                    dateRange={dateRange}
                    selectedMetric={selectedMetric}
                    onSelectMetric={setSelectedMetric}
                  />

                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="min-w-0 lg:col-span-5">
                      <EngagementFunnel
                        stages={funnelStages}
                        selectedCampaignName={selectedCampaign?.name ?? null}
                      />
                    </div>
                    <div className="min-w-0 lg:col-span-7">
                      <PerformanceChart
                        data={dailySeries}
                        dateRange={dateRange}
                        onChangeDateRange={setDateRange}
                        selectedMetric={selectedMetric}
                        onChangeMetric={setSelectedMetric}
                        selectedCampaignName={selectedCampaign?.name ?? null}
                      />
                    </div>
                  </div>

                  <CampaignTable
                    campaigns={filteredAndSortedCampaigns}
                    allCampaigns={campaigns}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    statusFilter={statusFilter}
                    onStatusFilterChange={setStatusFilter}
                    channelFilter={channelFilter}
                    onChannelFilterChange={setChannelFilter}
                    sortField={sortField}
                    sortDirection={sortDirection}
                    onSortChange={handleSortChange}
                    selectedCampaignId={selectedCampaignId}
                    onSelectCampaign={setSelectedCampaignId}
                    onToggleCampaignStatus={handleToggleCampaignStatus}
                    onResetFilters={handleResetFilters}
                  />
                </>
              )}

              {/* Campaigns-focused View */}
              {activeNav === "campaigns" && (
                <>
                  <KpiGrid
                    summary={kpiSummary}
                    dateRange={dateRange}
                    selectedMetric={selectedMetric}
                    onSelectMetric={setSelectedMetric}
                  />
                  <CampaignTable
                    campaigns={filteredAndSortedCampaigns}
                    allCampaigns={campaigns}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    statusFilter={statusFilter}
                    onStatusFilterChange={setStatusFilter}
                    channelFilter={channelFilter}
                    onChannelFilterChange={setChannelFilter}
                    sortField={sortField}
                    sortDirection={sortDirection}
                    onSortChange={handleSortChange}
                    selectedCampaignId={selectedCampaignId}
                    onSelectCampaign={setSelectedCampaignId}
                    onToggleCampaignStatus={handleToggleCampaignStatus}
                    onResetFilters={handleResetFilters}
                  />
                </>
              )}

              {/* Funnel-focused View */}
              {activeNav === "funnel" && (
                <>
                  <KpiGrid
                    summary={kpiSummary}
                    dateRange={dateRange}
                    selectedMetric={selectedMetric}
                    onSelectMetric={setSelectedMetric}
                  />
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="min-w-0 lg:col-span-5">
                      <EngagementFunnel
                        stages={funnelStages}
                        selectedCampaignName={selectedCampaign?.name ?? null}
                      />
                    </div>
                    <div className="min-w-0 lg:col-span-7">
                      <PerformanceChart
                        data={dailySeries}
                        dateRange={dateRange}
                        onChangeDateRange={setDateRange}
                        selectedMetric={selectedMetric}
                        onChangeMetric={setSelectedMetric}
                        selectedCampaignName={selectedCampaign?.name ?? null}
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Activity / Sequence Monitor View */}
              {activeNav === "activity" && (
                <>
                  <PerformanceChart
                    data={dailySeries}
                    dateRange={dateRange}
                    onChangeDateRange={setDateRange}
                    selectedMetric={selectedMetric}
                    onChangeMetric={setSelectedMetric}
                    selectedCampaignName={selectedCampaign?.name ?? null}
                  />
                  <SenderHealthPanel accounts={SENDER_ACCOUNTS} />
                </>
              )}

              {/* Sender Health View */}
              {activeNav === "senders" && (
                <SenderHealthPanel accounts={SENDER_ACCOUNTS} />
              )}

              {/* Workspace Settings View */}
              {activeNav === "settings" && (
                <section className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)]">
                  <h2 className="text-base font-semibold text-[var(--color-ink)]">
                    Demo Workspace Controls
                  </h2>
                  <p className="mt-1 max-w-2xl text-sm text-[var(--color-muted)]">
                    This analytics dashboard is an original implementation inspired by modern outbound campaign workflows. All campaign figures and daily sequences are generated locally in TypeScript.
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[var(--color-rule)] pt-5 sm:grid-cols-2">
                    <div className="rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] p-4">
                      <h3 className="text-sm font-medium text-[var(--color-ink)]">
                        Reset campaign edits
                      </h3>
                      <p className="mt-1 text-xs text-[var(--color-muted)]">
                        Restore original active/paused campaign statuses, date range, and cleared filters.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setCampaigns(MOCK_CAMPAIGNS);
                          setSelectedCampaignId(null);
                          setDateRange("30d");
                          setSelectedMetric("all");
                          handleResetFilters();
                          setActiveNav("analytics");
                        }}
                        className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-paper-2)]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Reset workspace
                      </button>
                    </div>

                    <div className="rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] p-4">
                      <h3 className="text-sm font-medium text-[var(--color-ink)]">
                        Test UI states
                      </h3>
                      <p className="mt-1 text-xs text-[var(--color-muted)]">
                        Preview loading skeletons, empty state onboarding, or error retry behavior.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {(["loading", "empty", "error"] as const).map(
                          (stateName) => (
                            <button
                              key={stateName}
                              type="button"
                              onClick={() => setDataMode(stateName)}
                              className="inline-flex h-8 items-center rounded-md border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-xs font-medium capitalize text-[var(--color-ink)] hover:bg-[var(--color-paper-2)]"
                            >
                              Preview {stateName}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
