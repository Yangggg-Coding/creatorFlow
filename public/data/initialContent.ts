import type { ContentItem } from "../../src/types/models";

export const initialContents: ContentItem[] = [
  {
    id: "seed-001",
    title: "How I started learning React",
    platform: "TikTok",
    status: "Idea",
    scheduledAt: null,
    createdAt: "2026-12-14T08:00:00.000Z",
  },
  {
    id: "seed-002",
    title: "My developer workspace setup",
    platform: "YouTube",
    status: "Draft",
    scheduledAt: "2026-12-18T18:00",
    createdAt: "2026-12-14T09:00:00.000Z",
  },
  {
    id: "seed-003",
    title: "Weekly coding progress",
    platform: "Instagram",
    status: "Scheduled",
    scheduledAt: "2026-12-20T12:00",
    createdAt: "2026-12-14T10:00:00.000Z",
  },
];
