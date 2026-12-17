import type {
  ContentItem,
} from "../types/models";

import { isContentStatus, isPlatform } from "../types/models";

const STORAGE_KEY = "creatorflow:contents:v1";

function isValidDateString(value: string): boolean {
  return !Number.isNaN(Date.parse(value));
}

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
    (item.scheduledAt === null ||
      (typeof item.scheduledAt === "string" &&
        isValidDateString(item.scheduledAt))) &&
    typeof item.createdAt === "string" &&
    isValidDateString(item.createdAt)
  );
}

export function loadContents(): {
  contents: ContentItem[];
  error: string | null;
} {
  let savedData: string | null;

  try {
    savedData = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return {
      contents: [],
      error: "Unable to access saved content. Your library was opened empty.",
    };
  }

  if (savedData === null) {
    return { contents: [], error: null };
  }

  let parsedData: unknown;
  try {
    parsedData = JSON.parse(savedData);
  } catch {
    return {
      contents: [],
      error: "Saved content is invalid. Your library was opened empty.",
    };
  }

  if (Array.isArray(parsedData) && parsedData.every(isContentItem)) {
    return { contents: parsedData, error: null };
  }

  return {
    contents: [],
    error: "Saved content has an unsupported format. Your library was opened empty.",
  };
}

export function saveContents(contents: ContentItem[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(contents));
    return true;
  } catch {
    return false;
  }
}
