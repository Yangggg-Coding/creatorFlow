import { describe, expect, it } from "vitest";

import { getOccurrences } from "./recurrence";
import type { ContentItem } from "../types/models";

const item: ContentItem = {
  id: "recurring-1",
  title: "Recurring post",
  platform: "Instagram",
  status: "Scheduled",
  scheduledAt: "2027-03-13T14:00:00.000Z",
  createdAt: "2026-12-14T08:00:00.000Z",
  timezone: "America/New_York",
  recurrence: "daily",
};

describe("getOccurrences", () => {
  it("keeps daily posts at their local wall-clock time across daylight saving", () => {
    const occurrences = getOccurrences(
      item,
      new Date("2027-03-13T00:00:00.000Z"),
      new Date("2027-03-16T00:00:00.000Z"),
    );

    expect(occurrences.map((date) => date.toISOString())).toEqual([
      "2027-03-13T14:00:00.000Z",
      "2027-03-14T13:00:00.000Z",
      "2027-03-15T13:00:00.000Z",
    ]);
  });

  it("clamps monthly recurrences to the last day of shorter months", () => {
    const monthlyItem: ContentItem = {
      ...item,
      scheduledAt: "2027-01-31T14:00:00.000Z",
      recurrence: "monthly",
    };
    const occurrences = getOccurrences(
      monthlyItem,
      new Date("2027-02-01T00:00:00.000Z"),
      new Date("2027-04-01T00:00:00.000Z"),
    );

    expect(occurrences.map((date) => date.toISOString())).toEqual([
      "2027-02-28T14:00:00.000Z",
      "2027-03-31T13:00:00.000Z",
    ]);
  });
});
