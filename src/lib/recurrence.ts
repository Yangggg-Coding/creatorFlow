import type { ContentItem, Recurrence } from "../types/models";

interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

function getZonedParts(date: Date, timezone: string): ZonedParts {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);

  return {
    year: value("year"),
    month: value("month"),
    day: value("day"),
    hour: value("hour"),
    minute: value("minute"),
    second: value("second"),
  };
}

function getDateInTimezone(parts: ZonedParts, timezone: string): Date {
  const targetUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );
  let timestamp = targetUtc;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const observed = getZonedParts(new Date(timestamp), timezone);
    const observedUtc = Date.UTC(
      observed.year,
      observed.month - 1,
      observed.day,
      observed.hour,
      observed.minute,
      observed.second,
    );
    const difference = targetUtc - observedUtc;
    if (difference === 0) break;
    timestamp += difference;
  }

  return new Date(timestamp);
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function getMonthlyParts(base: ZonedParts, monthOffset: number): ZonedParts {
  const monthDate = new Date(Date.UTC(base.year, base.month - 1 + monthOffset, 1));
  const year = monthDate.getUTCFullYear();
  const month = monthDate.getUTCMonth() + 1;

  return {
    ...base,
    year,
    month,
    day: Math.min(base.day, daysInMonth(year, month)),
  };
}

export function getOccurrences(
  item: ContentItem,
  rangeStart: Date,
  rangeEnd: Date,
): Date[] {
  if (!item.scheduledAt) return [];
  const baseDate = new Date(item.scheduledAt);
  if (Number.isNaN(baseDate.getTime())) return [];

  const recurrence: Recurrence = item.recurrence ?? "none";
  const timezone = item.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const base = getZonedParts(baseDate, timezone);
  const occurrences: Date[] = [];

  if (recurrence === "none") {
    return baseDate >= rangeStart && baseDate < rangeEnd ? [baseDate] : [];
  }

  if (recurrence === "monthly") {
    const rangeParts = getZonedParts(rangeStart, timezone);
    let monthOffset = Math.max(
      0,
      (rangeParts.year - base.year) * 12 + rangeParts.month - base.month - 1,
    );

    while (true) {
      const occurrence = getDateInTimezone(
        getMonthlyParts(base, monthOffset),
        timezone,
      );
      if (occurrence >= rangeEnd) break;
      if (occurrence >= rangeStart) occurrences.push(occurrence);
      monthOffset += 1;
    }

    return occurrences;
  }

  const intervalDays = recurrence === "daily" ? 1 : 7;
  const elapsedDays = Math.floor(
    (rangeStart.getTime() - baseDate.getTime()) / 86_400_000,
  );
  let dayOffset = Math.max(0, Math.floor(elapsedDays / intervalDays) - 2) * intervalDays;

  while (true) {
    const occurrenceParts = new Date(
      Date.UTC(base.year, base.month - 1, base.day + dayOffset, base.hour, base.minute, base.second),
    );
    const occurrence = getDateInTimezone(
      {
        ...base,
        year: occurrenceParts.getUTCFullYear(),
        month: occurrenceParts.getUTCMonth() + 1,
        day: occurrenceParts.getUTCDate(),
      },
      timezone,
    );
    if (occurrence >= rangeEnd) break;
    if (occurrence >= rangeStart) occurrences.push(occurrence);
    dayOffset += intervalDays;
  }

  return occurrences;
}
