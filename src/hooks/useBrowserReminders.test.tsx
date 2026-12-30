import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useBrowserReminders } from "./useBrowserReminders";
import type { ContentItem } from "../types/models";

const OPT_IN_KEY = "creatorflow:browser-reminders:v1";
const SENT_KEY = "creatorflow:sent-reminders:v1";

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  window.localStorage.clear();
});

describe("useBrowserReminders", () => {
  it("requests opt-in and records a due-soon reminder only once", async () => {
    const notifications: string[] = [];
    vi.stubGlobal(
      "Notification",
      class {
        static permission: NotificationPermission = "granted";
        static requestPermission = vi.fn(
          async () => "granted" as NotificationPermission,
        );

        constructor(title: string) {
          notifications.push(title);
        }
      },
    );
    const item: ContentItem = {
      id: "soon-1",
      title: "Next post",
      platform: "YouTube",
      status: "Scheduled",
      scheduledAt: new Date(Date.now() + 5 * 60_000).toISOString(),
      createdAt: new Date().toISOString(),
    };
    const { result } = renderHook(() => useBrowserReminders([item]));

    await act(async () => {
      await result.current.enableReminders();
    });

    expect(result.current.enabled).toBe(true);
    expect(window.localStorage.getItem(OPT_IN_KEY)).toBe("true");
    expect(notifications).toEqual(["Coming up: Next post"]);
    expect(window.localStorage.getItem(SENT_KEY)).toContain("soon-1");
  });
});
