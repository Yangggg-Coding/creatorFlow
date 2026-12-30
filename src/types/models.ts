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

export const RECURRENCES = ["none", "daily", "weekly", "monthly"] as const;
export type Recurrence = (typeof RECURRENCES)[number];

export function isRecurrence(value: unknown): value is Recurrence {
  return RECURRENCES.some((recurrence) => recurrence === value);
}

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
  caption?: string;
  mediaUrl?: string;
  timezone?: string;
  recurrence?: Recurrence;
}

export type CreateContentInput = Pick<
  ContentItem,
  "title" | "platform" | "scheduledAt"
> &
  Partial<Pick<ContentItem, "caption" | "mediaUrl" | "timezone" | "recurrence">>;
