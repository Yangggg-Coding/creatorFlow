import type {
  ContentItem,
} from "../types/models";

import {
  isContentStatus,
  isPlatform,
  isRecurrence,
} from "../types/models";

const STORAGE_KEY = "creatorflow:contents:v1";
const DATE_TIME_PATTERN =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})?$/;

function isValidDateString(value: string): boolean {
  const match = DATE_TIME_PATTERN.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6] ?? "0");
  const daysInMonth = [
    31,
    year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];

  if (
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > daysInMonth[month - 1] ||
    hour > 23 ||
    minute > 59 ||
    second > 59
  ) {
    return false;
  }

  const timezone = match[7];
  if (timezone && timezone !== "Z") {
    const offsetHours = Number(timezone.slice(1, 3));
    const offsetMinutes = Number(timezone.slice(4, 6));
    if (
      offsetHours > 14 ||
      offsetMinutes > 59 ||
      (offsetHours === 14 && offsetMinutes !== 0)
    ) {
      return false;
    }
  }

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
    isValidDateString(item.createdAt) &&
    (item.caption === undefined || typeof item.caption === "string") &&
    (item.mediaUrl === undefined || typeof item.mediaUrl === "string") &&
    (item.timezone === undefined ||
      (typeof item.timezone === "string" && isValidTimezone(item.timezone))) &&
    (item.recurrence === undefined || isRecurrence(item.recurrence))
  );
}

function isValidTimezone(timezone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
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
