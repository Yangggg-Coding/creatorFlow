export const PLATFORMS = [
  "TikTok",
  "Instagram",
  "YouTube",
  "Facebook",
] as const;
export type Platform = (typeof PLATFORMS)[number];

export const CONTENT_STATUSES = [
  "Idea",
  "Draft",
  "Scheduled",
  "Published",
] as const;
export type ContentStatus = (typeof CONTENT_STATUSES)[number];

export interface ContentItem {
  id: string;
  title: string;
  platform: Platform;
  status: ContentStatus;
  scheduledAt: string | null;
  createdAt: string;
}

export type CreateContentInput = Pick<
  ContentItem,
  "title" | "platform" | "scheduledAt"
>;
