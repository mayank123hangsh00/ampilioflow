export type DateRangeKey = "7d" | "14d" | "30d" | "90d";

export type CampaignStatus = "active" | "paused" | "completed" | "draft";

export type CampaignChannel = "LinkedIn" | "Email" | "Multichannel";

export type FunnelStageId =
  | "leads"
  | "invites_sent"
  | "accepted"
  | "messaged"
  | "replied";

export interface FunnelStage {
  id: FunnelStageId;
  label: string;
  count: number;
  conversionFromPrevious: number | null;
  overallRate: number;
  avgTimeLabel: string;
  dropOffCount: number;
  description: string;
}

export interface DailyPerformancePoint {
  date: string;
  label: string;
  leadsAdded: number;
  invitesSent: number;
  accepted: number;
  messagesSent: number;
  replies: number;
  meetingsBooked: number;
}

export interface Campaign {
  id: string;
  name: string;
  audience: string;
  channel: CampaignChannel;
  status: CampaignStatus;
  owner: string;
  senderAccount: string;
  leadsTotal: number;
  invitesSent: number;
  accepted: number;
  messagesSent: number;
  replied: number;
  meetingsBooked: number;
  dailyLimit: number;
  dailyUsed: number;
  lastActivityLabel: string;
  lastActivityIso: string;
  stepsCount: number;
  dailySeries: DailyPerformancePoint[];
}

export interface KpiSummary {
  totalLeads: number;
  leadsDeltaPct: number;
  invitesSent: number;
  invitesDeltaPct: number;
  acceptanceRate: number;
  acceptanceDeltaPts: number;
  replyRate: number;
  replyDeltaPts: number;
  acceptedCount: number;
  repliesCount: number;
}

export type SortField =
  | "name"
  | "status"
  | "leadsTotal"
  | "invitesSent"
  | "acceptanceRate"
  | "replyRate"
  | "lastActivityIso";

export type SortDirection = "asc" | "desc";

export type DashboardDataMode = "ready" | "loading" | "empty" | "error";

export type SidebarNavId =
  | "analytics"
  | "campaigns"
  | "funnel"
  | "activity"
  | "senders"
  | "settings";

export type PerformanceMetricKey =
  | "all"
  | "invitesSent"
  | "accepted"
  | "replies";

export interface SenderAccountHealth {
  id: string;
  name: string;
  role: string;
  channel: CampaignChannel;
  dailySent: number;
  dailyCap: number;
  warmupScore: number;
  status: "healthy" | "throttled" | "paused";
}
