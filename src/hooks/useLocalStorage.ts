import type {
  ContentItem,
} from "../types/models";

import { isContentStatus, isPlatform } from "../types/models";

import { initialContents } from "../../public/data/initialContent";

const STORAGE_KEY = "creatorflow:contents:v1";

//check if the structure is corret
function isContentItem(value: unknown): value is ContentItem {
  if (typeof value != "object" || value === null) {
    return false;
  }

  const item = value as Record<string, unknown>;

  return (
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    isPlatform(item.platform) &&
    isContentStatus(item.status) &&
    (item.scheduledAt === null || typeof item.scheduledAt === "string") &&
    typeof item.createdAt === "string"
  );
}

export function loadContents(): {
  contents: ContentItem[];
  error: string | null;
} {
  try {
    const savedData = window.localStorage.getItem(STORAGE_KEY);

    if (savedData === null) {
      return { contents: initialContents, error: null };
    }

    const parsedData: unknown = JSON.parse(savedData);

    if (Array.isArray(parsedData) && parsedData.every(isContentItem)) {
      return { contents: parsedData, error: null };
    }
    return {
      contents: initialContents,
      error: "Saved content could not be read. Showing starter content instead.",
    };
  } catch {
    return {
      contents: initialContents,
      error: "Unable to load saved content. Showing starter content instead.",
    };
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
