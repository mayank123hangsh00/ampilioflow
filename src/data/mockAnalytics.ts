import type {
  Campaign,
  DailyPerformancePoint,
  SenderAccountHealth,
} from "@/types/analytics";

interface CampaignSeed {
  id: string;
  name: string;
  audience: string;
  channel: Campaign["channel"];
  status: Campaign["status"];
  owner: string;
  senderAccount: string;
  baseLeadsPerDay: number;
  baseInvitesPerDay: number;
  acceptRate: number;
  messageRate: number;
  replyRate: number;
  meetingRate: number;
  dailyLimit: number;
  dailyUsed: number;
  lastActivityLabel: string;
  lastActivityIso: string;
  stepsCount: number;
  activeDays: number;
  phaseOffset: number;
}

const CAMPAIGN_SEEDS: CampaignSeed[] = [
  {
    id: "cmp-revops-q4",
    name: "Q4 RevOps VP Outbound",
    audience: "Series B-C SaaS RevOps, NA",
    channel: "Multichannel",
    status: "active",
    owner: "Nadia Patel",
    senderAccount: "nadia@ampilio-demo.example",
    baseLeadsPerDay: 24,
    baseInvitesPerDay: 19,
    acceptRate: 0.44,
    messageRate: 0.88,
    replyRate: 0.27,
    meetingRate: 0.34,
    dailyLimit: 35,
    dailyUsed: 29,
    lastActivityLabel: "14m ago",
    lastActivityIso: "2026-12-17T13:41:00+05:30",
    stepsCount: 5,
    activeDays: 90,
    phaseOffset: 1.1,
  },
  {
    id: "cmp-fintech-cfo",
    name: "Fintech CFO Automation Audit",
    audience: "EU & UK Finance Leaders",
    channel: "LinkedIn",
    status: "active",
    owner: "Marcus Lindqvist",
    senderAccount: "marcus@ampilio-demo.example",
    baseLeadsPerDay: 18,
    baseInvitesPerDay: 15,
    acceptRate: 0.39,
    messageRate: 0.85,
    replyRate: 0.23,
    meetingRate: 0.28,
    dailyLimit: 25,
    dailyUsed: 21,
    lastActivityLabel: "38m ago",
    lastActivityIso: "2026-12-17T13:17:00+05:30",
    stepsCount: 4,
    activeDays: 75,
    phaseOffset: 2.3,
  },
  {
    id: "cmp-devtools-eng",
    name: "DevTools Engineering Heads",
    audience: "VP Eng & Staff Leads (50-250 HC)",
    channel: "LinkedIn",
    status: "active",
    owner: "Elena Rostova",
    senderAccount: "elena@ampilio-demo.example",
    baseLeadsPerDay: 21,
    baseInvitesPerDay: 16,
    acceptRate: 0.36,
    messageRate: 0.82,
    replyRate: 0.19,
    meetingRate: 0.25,
    dailyLimit: 30,
    dailyUsed: 24,
    lastActivityLabel: "1h ago",
    lastActivityIso: "2026-12-17T12:48:00+05:30",
    stepsCount: 6,
    activeDays: 90,
    phaseOffset: 0.4,
  },
  {
    id: "cmp-agency-partners",
    name: "B2B Growth Agency Partners",
    audience: "Outbound & Demand Agencies",
    channel: "Multichannel",
    status: "active",
    owner: "Nadia Patel",
    senderAccount: "partners@ampilio-demo.example",
    baseLeadsPerDay: 15,
    baseInvitesPerDay: 13,
    acceptRate: 0.48,
    messageRate: 0.91,
    replyRate: 0.31,
    meetingRate: 0.38,
    dailyLimit: 25,
    dailyUsed: 18,
    lastActivityLabel: "2h ago",
    lastActivityIso: "2026-12-17T11:50:00+05:30",
    stepsCount: 4,
    activeDays: 60,
    phaseOffset: 3.1,
  },
  {
    id: "cmp-cloud-sec",
    name: "Cloud Security CISO Sequence",
    audience: "Enterprise InfoSec Directors",
    channel: "Email",
    status: "paused",
    owner: "Devon Brooks",
    senderAccount: "devon@ampilio-demo.example",
    baseLeadsPerDay: 14,
    baseInvitesPerDay: 11,
    acceptRate: 0.31,
    messageRate: 0.78,
    replyRate: 0.16,
    meetingRate: 0.21,
    dailyLimit: 25,
    dailyUsed: 0,
    lastActivityLabel: "2d ago",
    lastActivityIso: "2026-12-15T16:10:00+05:30",
    stepsCount: 5,
    activeDays: 64,
    phaseOffset: 1.8,
  },
  {
    id: "cmp-product-plg",
    name: "PLG Product Marketing Cohort",
    audience: "Head of PMM, Cloud Software",
    channel: "LinkedIn",
    status: "active",
    owner: "Hannah Cho",
    senderAccount: "hannah@ampilio-demo.example",
    baseLeadsPerDay: 16,
    baseInvitesPerDay: 14,
    acceptRate: 0.42,
    messageRate: 0.87,
    replyRate: 0.25,
    meetingRate: 0.31,
    dailyLimit: 25,
    dailyUsed: 22,
    lastActivityLabel: "25m ago",
    lastActivityIso: "2026-12-17T13:30:00+05:30",
    stepsCount: 4,
    activeDays: 45,
    phaseOffset: 4.0,
  },
  {
    id: "cmp-webinar-followup",
    name: "Autumn Benchmark Attendees",
    audience: "Event Registrants & Downloaders",
    channel: "Multichannel",
    status: "completed",
    owner: "Marcus Lindqvist",
    senderAccount: "marcus@ampilio-demo.example",
    baseLeadsPerDay: 12,
    baseInvitesPerDay: 10,
    acceptRate: 0.53,
    messageRate: 0.92,
    replyRate: 0.35,
    meetingRate: 0.41,
    dailyLimit: 20,
    dailyUsed: 0,
    lastActivityLabel: "6d ago",
    lastActivityIso: "2026-12-11T18:20:00+05:30",
    stepsCount: 3,
    activeDays: 42,
    phaseOffset: 2.7,
  },
  {
    id: "cmp-hrtech-people",
    name: "HR Tech People Ops Outreach",
    audience: "VP People, Remote-First Orgs",
    channel: "LinkedIn",
    status: "paused",
    owner: "Hannah Cho",
    senderAccount: "hannah@ampilio-demo.example",
    baseLeadsPerDay: 11,
    baseInvitesPerDay: 9,
    acceptRate: 0.35,
    messageRate: 0.81,
    replyRate: 0.18,
    meetingRate: 0.22,
    dailyLimit: 20,
    dailyUsed: 0,
    lastActivityLabel: "4d ago",
    lastActivityIso: "2026-12-13T10:05:00+05:30",
    stepsCount: 4,
    activeDays: 52,
    phaseOffset: 0.9,
  },
  {
    id: "cmp-ai-infra-seed",
    name: "AI Infrastructure Founders",
    audience: "Seed-Series A CTOs, US West",
    channel: "LinkedIn",
    status: "completed",
    owner: "Elena Rostova",
    senderAccount: "elena@ampilio-demo.example",
    baseLeadsPerDay: 13,
    baseInvitesPerDay: 11,
    acceptRate: 0.46,
    messageRate: 0.89,
    replyRate: 0.29,
    meetingRate: 0.36,
    dailyLimit: 20,
    dailyUsed: 0,
    lastActivityLabel: "9d ago",
    lastActivityIso: "2026-12-08T14:40:00+05:30",
    stepsCount: 5,
    activeDays: 55,
    phaseOffset: 3.6,
  },
  {
    id: "cmp-apac-enterprise",
    name: "APAC Enterprise SDR Pods",
    audience: "Sales Development Directors, SG/AU",
    channel: "Multichannel",
    status: "draft",
    owner: "Devon Brooks",
    senderAccount: "devon@ampilio-demo.example",
    baseLeadsPerDay: 0,
    baseInvitesPerDay: 0,
    acceptRate: 0,
    messageRate: 0,
    replyRate: 0,
    meetingRate: 0,
    dailyLimit: 30,
    dailyUsed: 0,
    lastActivityLabel: "Edited 3h ago",
    lastActivityIso: "2026-12-17T10:55:00+05:30",
    stepsCount: 5,
    activeDays: 0,
    phaseOffset: 0,
  },
];

const REFERENCE_END_DATE = new Date("2026-12-17T00:00:00Z");
const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatDateLabel(date: Date): { iso: string; label: string } {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  const monthShort = MONTH_NAMES[date.getUTCMonth()];
  return {
    iso: `${year}-${month}-${day}`,
    label: `${monthShort} ${day}`,
  };
}

function buildDailySeries(seed: CampaignSeed): DailyPerformancePoint[] {
  const totalDays = 90;
  const points: DailyPerformancePoint[] = [];

  for (let i = totalDays - 1; i >= 0; i--) {
    const dayDate = new Date(REFERENCE_END_DATE);
    dayDate.setUTCDate(REFERENCE_END_DATE.getUTCDate() - i);
    const { iso, label } = formatDateLabel(dayDate);

    const dayIndex = totalDays - 1 - i; // 0 (oldest) to 89 (today)
    const dayOfWeek = dayDate.getUTCDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    // Draft campaigns or campaigns outside their active window produce 0 activity
    const startOffset = totalDays - seed.activeDays;
    const isCompletedBeforeEnd = seed.status === "completed" && i < 6;
    const isPausedRecent = seed.status === "paused" && i < 2;

    if (
      seed.status === "draft" ||
      dayIndex < startOffset ||
      isCompletedBeforeEnd ||
      isPausedRecent
    ) {
      points.push({
        date: iso,
        label,
        leadsAdded: 0,
        invitesSent: 0,
        accepted: 0,
        messagesSent: 0,
        replies: 0,
        meetingsBooked: 0,
      });
      continue;
    }

    const weekendFactor = isWeekend ? 0.34 : 1.0;
    const wave =
      1 +
      0.18 * Math.sin(dayIndex * 0.42 + seed.phaseOffset) +
      0.09 * Math.cos(dayIndex * 0.19 - seed.phaseOffset);
    // Gentle upward performance trend over the last 30 days
    const recencyLift = dayIndex > 60 ? 1.12 : 1.0;

    const leadsAdded = Math.max(
      1,
      Math.round(seed.baseLeadsPerDay * weekendFactor * wave)
    );
    const invitesSent = Math.max(
      1,
      Math.round(seed.baseInvitesPerDay * weekendFactor * wave * recencyLift)
    );
    const acceptJitter =
      1 + 0.08 * Math.sin(dayIndex * 0.61 + seed.phaseOffset * 2);
    const accepted = Math.min(
      invitesSent,
      Math.max(0, Math.round(invitesSent * seed.acceptRate * acceptJitter))
    );
    const messagesSent = Math.min(
      accepted,
      Math.max(0, Math.round(accepted * seed.messageRate))
    );
    const replyJitter =
      1 + 0.12 * Math.cos(dayIndex * 0.53 + seed.phaseOffset);
    const replies = Math.min(
      messagesSent,
      Math.max(0, Math.round(accepted * seed.replyRate * replyJitter))
    );
    const meetingsBooked = Math.min(
      replies,
      Math.max(0, Math.round(replies * seed.meetingRate))
    );

    points.push({
      date: iso,
      label,
      leadsAdded,
      invitesSent,
      accepted,
      messagesSent,
      replies,
      meetingsBooked,
    });
  }

  return points;
}

export const MOCK_CAMPAIGNS: Campaign[] = CAMPAIGN_SEEDS.map((seed) => {
  const dailySeries = buildDailySeries(seed);

  // Draft campaigns hold uploaded prospect lists awaiting launch
  const draftLeads = seed.status === "draft" ? 420 : 0;

  const totals = dailySeries.reduce(
    (acc, day) => {
      acc.leadsTotal += day.leadsAdded;
      acc.invitesSent += day.invitesSent;
      acc.accepted += day.accepted;
      acc.messagesSent += day.messagesSent;
      acc.replied += day.replies;
      acc.meetingsBooked += day.meetingsBooked;
      return acc;
    },
    {
      leadsTotal: draftLeads,
      invitesSent: 0,
      accepted: 0,
      messagesSent: 0,
      replied: 0,
      meetingsBooked: 0,
    }
  );

  return {
    id: seed.id,
    name: seed.name,
    audience: seed.audience,
    channel: seed.channel,
    status: seed.status,
    owner: seed.owner,
    senderAccount: seed.senderAccount,
    leadsTotal: totals.leadsTotal,
    invitesSent: totals.invitesSent,
    accepted: totals.accepted,
    messagesSent: totals.messagesSent,
    replied: totals.replied,
    meetingsBooked: totals.meetingsBooked,
    dailyLimit: seed.dailyLimit,
    dailyUsed: seed.dailyUsed,
    lastActivityLabel: seed.lastActivityLabel,
    lastActivityIso: seed.lastActivityIso,
    stepsCount: seed.stepsCount,
    dailySeries,
  };
});

export const SENDER_ACCOUNTS: SenderAccountHealth[] = [
  {
    id: "snd-1",
    name: "Nadia Patel",
    role: "Head of Outbound",
    channel: "Multichannel",
    dailySent: 47,
    dailyCap: 60,
    warmupScore: 98,
    status: "healthy",
  },
  {
    id: "snd-2",
    name: "Marcus Lindqvist",
    role: "Enterprise AE",
    channel: "LinkedIn",
    dailySent: 21,
    dailyCap: 25,
    warmupScore: 96,
    status: "healthy",
  },
  {
    id: "snd-3",
    name: "Elena Rostova",
    role: "Technical BD",
    channel: "LinkedIn",
    dailySent: 24,
    dailyCap: 30,
    warmupScore: 94,
    status: "healthy",
  },
  {
    id: "snd-4",
    name: "Hannah Cho",
    role: "Growth Lead",
    channel: "LinkedIn",
    dailySent: 22,
    dailyCap: 25,
    warmupScore: 97,
    status: "healthy",
  },
  {
    id: "snd-5",
    name: "Devon Brooks",
    role: "Security Outbound",
    channel: "Email",
    dailySent: 0,
    dailyCap: 25,
    warmupScore: 81,
    status: "throttled",
  },
];
