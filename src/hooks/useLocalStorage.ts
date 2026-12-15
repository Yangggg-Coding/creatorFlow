import type {
  ContentItem,
} from "../../src/types/models";

import { CONTENT_STATUSES, PLATFORMS } from "../../src/types/models";

import { initialContents } from "../../public/data/initialContent";

const STORAGE_KEY = "creatorflow:contents:v1";

//check if the structure is corret
function isContentItem(value: unknown): value is ContentItem {
  if (typeof value != "object" || value === null) {
    return false;
  }

  const item = value as Record<string, unknown>;

  const validPlatform = PLATFORMS.some(
    (platform) => platform === item.platform,
  );
  const validStatus = CONTENT_STATUSES.some(
    (status) => status === item.status,
  );

  return (
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    validPlatform &&
    validStatus &&
    (item.scheduledAt === null || typeof item.scheduledAt === "string") &&
    typeof item.createdAt === "string"
  );
}

export function loadContents(): ContentItem[] {
  try {
    const savedData = window.localStorage.getItem(STORAGE_KEY);

    if (savedData === null) {
      return initialContents;
    }

    const parsedData: unknown = JSON.parse(savedData);

    if (Array.isArray(parsedData) && parsedData.every(isContentItem)) {
      return parsedData;
    }
    return initialContents;
  } catch {
    return initialContents;
  }
}

export function saveContents(contents: ContentItem[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(contents));
    return true;
  } catch {
    return false;
  }
}
