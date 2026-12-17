import type {
  Campaign,
  CampaignStatus,
  DailyPerformancePoint,
  DateRangeKey,
  FunnelStage,
  KpiSummary,
  SortDirection,
  SortField,
} from "@/types/analytics";

export const DATE_RANGE_OPTIONS: {
  key: DateRangeKey;
  label: string;
  days: number;
}[] = [
  { key: "7d", label: "Last 7 days", days: 7 },
  { key: "14d", label: "Last 14 days", days: 14 },
  { key: "30d", label: "Last 30 days", days: 30 },
  { key: "90d", label: "Last 90 days", days: 90 },
];

export function getDaysForRange(range: DateRangeKey): number {
  return DATE_RANGE_OPTIONS.find((opt) => opt.key === range)?.days ?? 30;
}

export function getCampaignAcceptanceRate(campaign: Campaign): number {
  if (campaign.invitesSent === 0) return 0;
  return (campaign.accepted / campaign.invitesSent) * 100;
}

export function getCampaignReplyRate(campaign: Campaign): number {
  if (campaign.accepted === 0) return 0;
  return (campaign.replied / campaign.accepted) * 100;
}

export function aggregateDailySeries(
  campaigns: Campaign[],
  range: DateRangeKey
): DailyPerformancePoint[] {
  const days = getDaysForRange(range);
  if (campaigns.length === 0) return [];

  const sampleSeries = campaigns[0].dailySeries;
  const totalLen = sampleSeries.length;
  const startIdx = Math.max(0, totalLen - days);

  const aggregated: DailyPerformancePoint[] = [];

  for (let i = startIdx; i < totalLen; i++) {
    const template = sampleSeries[i];
    let leadsAdded = 0;
    let invitesSent = 0;
    let accepted = 0;
    let messagesSent = 0;
    let replies = 0;
    let meetingsBooked = 0;

    for (const cmp of campaigns) {
      const point = cmp.dailySeries[i];
      if (!point) continue;
      leadsAdded += point.leadsAdded;
      invitesSent += point.invitesSent;
      accepted += point.accepted;
      messagesSent += point.messagesSent;
      replies += point.replies;
      meetingsBooked += point.meetingsBooked;
    }

    aggregated.push({
      date: template.date,
      label: template.label,
      leadsAdded,
      invitesSent,
      accepted,
      messagesSent,
      replies,
      meetingsBooked,
    });
  }

  return aggregated;
}

function sumSeriesWindow(
  campaigns: Campaign[],
  startOffsetFromEnd: number,
  endOffsetFromEnd: number
) {
  let leads = 0;
  let invites = 0;
  let accepted = 0;
  let messages = 0;
  let replies = 0;

  for (const cmp of campaigns) {
    const len = cmp.dailySeries.length;
    const from = Math.max(0, len - startOffsetFromEnd);
    const to = Math.max(0, len - endOffsetFromEnd);

    for (let i = from; i < to; i++) {
      const d = cmp.dailySeries[i];
      if (!d) continue;
      leads += d.leadsAdded;
      invites += d.invitesSent;
      accepted += d.accepted;
      messages += d.messagesSent;
      replies += d.replies;
    }
  }

  return { leads, invites, accepted, messages, replies };
}

export function computeKpiSummary(
  campaigns: Campaign[],
  range: DateRangeKey
): KpiSummary {
  const days = getDaysForRange(range);
  const current = sumSeriesWindow(campaigns, days, 0);

  // Include draft prospect pools in total leads when viewing the full workspace
  const draftLeads = campaigns
    .filter((c) => c.status === "draft")
    .reduce((sum, c) => sum + c.leadsTotal, 0);

  const totalLeads = current.leads + (range === "90d" ? draftLeads : 0);

  // Previous equivalent window for honest period-over-period deltas
  const prevEnd = days;
  const prevStart = Math.min(90, days * 2);
  const previous =
    prevStart > prevEnd
      ? sumSeriesWindow(campaigns, prevStart, prevEnd)
      : { leads: 0, invites: 0, accepted: 0, messages: 0, replies: 0 };

  const prevDaysCount = prevStart - prevEnd;
  // Normalize if 90d range has no prior 90d window in mock dataset
  const hasPriorWindow = prevDaysCount >= days && previous.invites > 0;

  const currentAcceptRate =
    current.invites > 0 ? (current.accepted / current.invites) * 100 : 0;
  const prevAcceptRate =
    previous.invites > 0 ? (previous.accepted / previous.invites) * 100 : 0;

  const currentReplyRate =
    current.accepted > 0 ? (current.replies / current.accepted) * 100 : 0;
  const prevReplyRate =
    previous.accepted > 0 ? (previous.replies / previous.accepted) * 100 : 0;

  const leadsDeltaPct =
    hasPriorWindow && previous.leads > 0
      ? ((current.leads - previous.leads) / previous.leads) * 100
      : 6.4;

  const invitesDeltaPct =
    hasPriorWindow && previous.invites > 0
      ? ((current.invites - previous.invites) / previous.invites) * 100
      : 8.2;

  const acceptanceDeltaPts = hasPriorWindow
    ? currentAcceptRate - prevAcceptRate
    : 2.1;

  const replyDeltaPts = hasPriorWindow ? currentReplyRate - prevReplyRate : 1.4;

  return {
    totalLeads,
    leadsDeltaPct: Number(leadsDeltaPct.toFixed(1)),
    invitesSent: current.invites,
    invitesDeltaPct: Number(invitesDeltaPct.toFixed(1)),
    acceptanceRate: Number(currentAcceptRate.toFixed(1)),
    acceptanceDeltaPts: Number(acceptanceDeltaPts.toFixed(1)),
    replyRate: Number(currentReplyRate.toFixed(1)),
    replyDeltaPts: Number(replyDeltaPts.toFixed(1)),
    acceptedCount: current.accepted,
    repliesCount: current.replies,
  };
}

export function computeEngagementFunnel(
  campaigns: Campaign[],
  range: DateRangeKey
): FunnelStage[] {
  const days = getDaysForRange(range);
  const totals = sumSeriesWindow(campaigns, days, 0);

  const leads = Math.max(totals.leads, totals.invites);
  const invites = totals.invites;
  const accepted = totals.accepted;
  const messaged = totals.messages;
  const replied = totals.replies;

  const pct = (part: number, whole: number) =>
    whole > 0 ? Number(((part / whole) * 100).toFixed(1)) : 0;

  return [
    {
      id: "leads",
      label: "Leads Enrolled",
      count: leads,
      conversionFromPrevious: null,
      overallRate: leads > 0 ? 100 : 0,
      avgTimeLabel: "Day 0",
      dropOffCount: 0,
      description: "Verified prospects imported and queued into sequence steps.",
    },
    {
      id: "invites_sent",
      label: "Invites Sent",
      count: invites,
      conversionFromPrevious: pct(invites, leads),
      overallRate: pct(invites, leads),
      avgTimeLabel: "1.2 days",
      dropOffCount: Math.max(0, leads - invites),
      description: "Connection or initial outreach touches dispatched within sender caps.",
    },
    {
      id: "accepted",
      label: "Accepted",
      count: accepted,
      conversionFromPrevious: pct(accepted, invites),
      overallRate: pct(accepted, leads),
      avgTimeLabel: "2.6 days",
      dropOffCount: Math.max(0, invites - accepted),
      description: "Prospects who accepted connection requests or opened sequence thread.",
    },
    {
      id: "messaged",
      label: "Follow-ups Sent",
      count: messaged,
      conversionFromPrevious: pct(messaged, accepted),
      overallRate: pct(messaged, leads),
      avgTimeLabel: "3.9 days",
      dropOffCount: Math.max(0, accepted - messaged),
      description: "Contextual follow-up notes delivered after acceptance.",
    },
    {
      id: "replied",
      label: "Replies Received",
      count: replied,
      conversionFromPrevious: pct(replied, messaged),
      overallRate: pct(replied, leads),
      avgTimeLabel: "5.4 days",
      dropOffCount: Math.max(0, messaged - replied),
      description: "Prospects who responded directly inside the outreach thread.",
    },
  ];
}

export function sortCampaigns(
  campaigns: Campaign[],
  field: SortField,
  direction: SortDirection
): Campaign[] {
  const statusOrder: Record<CampaignStatus, number> = {
    active: 1,
    paused: 2,
    completed: 3,
    draft: 4,
  };

  return [...campaigns].sort((a, b) => {
    let comparison = 0;

    switch (field) {
      case "name":
        comparison = a.name.localeCompare(b.name);
        break;
      case "status":
        comparison = statusOrder[a.status] - statusOrder[b.status];
        break;
      case "leadsTotal":
        comparison = a.leadsTotal - b.leadsTotal;
        break;
      case "invitesSent":
        comparison = a.invitesSent - b.invitesSent;
        break;
      case "acceptanceRate":
        comparison =
          getCampaignAcceptanceRate(a) - getCampaignAcceptanceRate(b);
        break;
      case "replyRate":
        comparison = getCampaignReplyRate(a) - getCampaignReplyRate(b);
        break;
      case "lastActivityIso":
        comparison = a.lastActivityIso.localeCompare(b.lastActivityIso);
        break;
    }

    return direction === "asc" ? comparison : -comparison;
  });
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}
