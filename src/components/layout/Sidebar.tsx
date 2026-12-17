"use client";

import React, { useEffect } from "react";
import {
  Activity,
  BarChart3,
  Filter,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import type { SidebarNavId } from "@/types/analytics";

interface NavItem {
  id: SidebarNavId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "campaigns", label: "Campaigns", icon: Layers, badge: "10" },
  { id: "funnel", label: "Engagement Funnel", icon: Filter },
  { id: "activity", label: "Sequence Monitor", icon: Activity },
  { id: "senders", label: "Sender Health", icon: ShieldCheck },
  { id: "settings", label: "Workspace", icon: Settings },
];

interface SidebarProps {
  activeNav: SidebarNavId;
  onSelectNav: (id: SidebarNavId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  activeCampaignCount: number;
}

export function Sidebar({
  activeNav,
  onSelectNav,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  activeCampaignCount,
}: SidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseMobile();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const handleNavClick = (id: SidebarNavId) => {
    onSelectNav(id);
    onCloseMobile();
  };

  const navContent = (isMobileDrawer: boolean) => {
    const isCompact = collapsed && !isMobileDrawer;

    return (
      <div className="flex h-full flex-col justify-between bg-[var(--color-paper-2)] text-[var(--color-ink)]">
        <div>
          {/* Brand row */}
          <div
            className={`flex h-16 items-center border-b border-[var(--color-rule)] ${
              isCompact ? "justify-center px-2" : "justify-between px-4"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-accent)] text-[var(--color-accent-ink)]"
                aria-hidden="true"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 17l5-5 4 4 7-9" />
                  <path d="M16 7h4v4" />
                </svg>
              </div>
              {!isCompact && (
                <div className="min-w-0">
                  <span className="block truncate text-sm font-semibold tracking-tight text-[var(--color-ink)]">
                    Ampilio
                  </span>
                  <span className="block truncate text-xs text-[var(--color-muted)]">
                    Outreach suite
                  </span>
                </div>
              )}
            </div>

            {isMobileDrawer ? (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-muted)] transition-colors hover:bg-[var(--color-paper-3)] hover:text-[var(--color-ink)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              !isCompact && (
                <button
                  type="button"
                  onClick={onToggleCollapse}
                  aria-label="Collapse sidebar"
                  aria-expanded={!collapsed}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--color-muted)] transition-colors hover:bg-[var(--color-paper-3)] hover:text-[var(--color-ink)]"
                >
                  <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                </button>
              )
            )}
          </div>

          {isCompact && !isMobileDrawer && (
            <div className="flex justify-center border-b border-[var(--color-rule)] py-2">
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Expand sidebar"
                aria-expanded={!collapsed}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[var(--color-muted)] transition-colors hover:bg-[var(--color-paper-3)] hover:text-[var(--color-ink)]"
              >
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Primary Navigation */}
          <nav
            aria-label="Dashboard sections"
            className={`space-y-1 py-4 ${isCompact ? "px-2" : "px-3"}`}
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              const badgeValue =
                item.id === "campaigns"
                  ? String(activeCampaignCount)
                  : item.badge;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  title={isCompact ? item.label : undefined}
                  className={`group flex h-10 w-full items-center rounded-lg text-sm transition-colors ${
                    isCompact ? "justify-center px-0" : "justify-between px-3"
                  } ${
                    isActive
                      ? "bg-[var(--color-surface)] font-medium text-[var(--color-accent)] shadow-[var(--shadow-card)] ring-1 ring-[var(--color-rule)]"
                      : "font-normal text-[var(--color-ink-2)] hover:bg-[var(--color-paper-3)] hover:text-[var(--color-ink)]"
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive
                          ? "text-[var(--color-accent)]"
                          : "text-[var(--color-muted)] group-hover:text-[var(--color-ink)]"
                      }`}
                    />
                    {!isCompact && (
                      <span className="truncate whitespace-nowrap">
                        {item.label}
                      </span>
                    )}
                  </span>
                  {!isCompact && badgeValue && (
                    <span
                      className={`tabular-nums rounded px-1.5 py-0.5 text-xs ${
                        isActive
                          ? "bg-[var(--color-accent-soft)] font-medium text-[var(--color-accent)]"
                          : "bg-[var(--color-paper-3)] text-[var(--color-muted)]"
                      }`}
                    >
                      {badgeValue}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer workspace info */}
        <div
          className={`border-t border-[var(--color-rule)] ${
            isCompact ? "p-2.5" : "p-4"
          }`}
        >
          {isCompact ? (
            <div
              className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-accent-soft)] text-xs font-semibold text-[var(--color-accent)]"
              title="Revenue Growth Team · Sample workspace"
            >
              RG
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent-soft)] text-xs font-semibold text-[var(--color-accent)]">
                  RG
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-[var(--color-ink)]">
                    Revenue Growth Pod
                  </p>
                  <p className="truncate text-xs text-[var(--color-muted)]">
                    Simulated local dataset
                  </p>
                </div>
              </div>
              <p className="text-[11px] leading-relaxed text-[var(--color-muted)]">
                Original demo UI inspired by modern outreach analytics.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-[var(--color-rule)] lg:block ${
          collapsed ? "w-[68px]" : "w-60"
        }`}
        aria-label="Sidebar navigation"
      >
        <div className="sticky top-0 h-dvh">{navContent(false)}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-[var(--color-ink)]/30 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-68 max-w-[85vw] border-r border-[var(--color-rule)] shadow-xl">
            {navContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
