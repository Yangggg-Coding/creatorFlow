export const PLATFORMS = [
  "TikTok",
  "Instagram",
  "YouTube",
  "Facebook",
] as const;
export type Platform = (typeof PLATFORMS)[number];

export function isPlatform(value: unknown): value is Platform {
  return PLATFORMS.some((platform) => platform === value);
}

export const CONTENT_STATUSES = [
  "Idea",
  "Draft",
  "Scheduled",
  "Published",
] as const;
export type ContentStatus = (typeof CONTENT_STATUSES)[number];

export function isContentStatus(value: unknown): value is ContentStatus {
  return CONTENT_STATUSES.some((status) => status === value);
}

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
