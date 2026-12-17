# Ampilio — Campaign Analytics Dashboard

An original SaaS campaign analytics dashboard built with **Next.js App Router**, **React**, **TypeScript**, **Tailwind CSS**, **Recharts**, and **Lucide Icons**. Inspired by modern B2B outbound sequence and engagement analytics workflows using locally simulated mock data.

## Features

- **Collapsible Navigation Shell:** Responsive desktop sidebar and mobile drawer with dedicated views for Analytics, Campaigns, Engagement Funnel, Sequence Monitor, Sender Health, and Workspace settings.
- **KPI Summary Cards:** Real-time computed metrics for **Total Leads**, **Invites Sent**, **Acceptance Rate**, and **Reply Rate** with period-over-period comparisons and interactive chart series focus.
- **Interactive Engagement Funnel:** Five-stage conversion funnel (*Leads Enrolled* → *Invites Sent* → *Accepted* → *Follow-ups Sent* → *Replies Received*) with step conversion rates, drop-off counts, and median stage timing.
- **Campaign Performance Chart:** Recharts area and bar visualizations with selectable `7D`, `14D`, `30D`, and `90D` date ranges, series toggles, and conversion tooltips.
- **Searchable, Sortable Campaign Table:** Filter by search query, status (`All`, `Active`, `Paused`, `Completed`, `Draft`), and channel (`LinkedIn`, `Multichannel`, `Email`); sort across numeric and activity columns; isolate dashboard metrics to a single campaign; and toggle Pause/Resume state.
- **UI States & Export:** Built-in loading skeletons, actionable empty states, error retry states, and CSV export of filtered campaign metrics.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Create an optimized production build
- `npm run lint` — Run ESLint checks
- `npx tsc --noEmit` — Run TypeScript type checking

> **Note:** This project is an original UI implementation with locally generated mock data and is not an official Ampliflow product.
