export const PLATFORMS = [
  "TikTok",
  "Instagram",
  "YouTube",
  "Facebook",
] as const;
export type platForm = (typeof PLATFORMS)[number];

export const CONTENT_STATUSES = [
  "Idea",
  "Draft",
  "Scheduled",
  "Scheduled",
  "Published",
] as const;
export type contentStatus = (typeof CONTENT_STATUSES)[number];

export interface ContentItem {
  id: string;
  title: string;
  platform: platForm;
  status: contentStatus;
  scheduledAt: string | null;
  createdAt: string;
}

export type CreateContentInput = Pick<
  ContentItem,
  "title" | "platform" | "scheduledAt"
>;
