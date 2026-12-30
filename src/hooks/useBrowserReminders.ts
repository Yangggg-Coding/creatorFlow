import { useCallback, useEffect, useState } from "react";

import type { ContentItem } from "../types/models";
import { getOccurrences } from "../lib/recurrence";

const OPT_IN_KEY = "creatorflow:browser-reminders:v1";
const SENT_KEY = "creatorflow:sent-reminders:v1";
const REMINDER_WINDOW_MS = 15 * 60_000;

function loadReminderPreference(): { enabled: boolean; error: string | null } {
  try {
    return {
      enabled: window.localStorage.getItem(OPT_IN_KEY) === "true",
      error: null,
    };
  } catch {
    return {
      enabled: false,
      error: "Unable to read the browser reminder preference.",
    };
  }
}

function loadSentReminderKeys(): Set<string> {
  const saved = window.localStorage.getItem(SENT_KEY);
  const parsed: unknown = saved ? JSON.parse(saved) : [];
  if (!Array.isArray(parsed) || !parsed.every((key) => typeof key === "string")) {
    throw new Error("Stored reminder history has an unsupported format.");
  }
  return new Set(parsed);
}

export function useBrowserReminders(items: ContentItem[]) {
  const [state, setState] = useState(loadReminderPreference);
  const { enabled, error } = state;

  const enableReminders = useCallback(async () => {
    if (!("Notification" in window)) {
      setState((current) => ({
        ...current,
        error: "This browser does not support notifications.",
      }));
      return;
    }

    const permission =
      Notification.permission === "default"
        ? await Notification.requestPermission()
        : Notification.permission;
    if (permission !== "granted") {
      setState((current) => ({
        ...current,
        error:
          permission === "denied"
            ? "Notifications are blocked in this browser's site settings."
            : "Browser notification permission was not granted.",
      }));
      return;
    }

    try {
      window.localStorage.setItem(OPT_IN_KEY, "true");
      setState({ enabled: true, error: null });
    } catch {
      setState((current) => ({
        ...current,
        error: "Unable to save the browser reminder preference.",
      }));
    }
  }, []);

  useEffect(() => {
    if (!enabled || !("Notification" in window) || Notification.permission !== "granted") {
      return;
    }

    function checkSchedules(): void {
      const now = new Date();
      const soon = new Date(now.getTime() + REMINDER_WINDOW_MS);

      try {
        const sent = loadSentReminderKeys();
        const newReminders: string[] = [];

        for (const item of items) {
          if (!item.scheduledAt || item.status !== "Scheduled") continue;
          const scheduleKey = `${item.id}:${item.scheduledAt}`;

          if (item.recurrence && item.recurrence !== "none") {
            const nextOccurrence = getOccurrences(item, now, soon)[0];
            if (!nextOccurrence) continue;
            const reminderKey = `${scheduleKey}:${nextOccurrence.toISOString()}`;
            if (sent.has(reminderKey)) continue;
            new Notification(`Coming up: ${item.title}`, {
              body: `${item.platform} is scheduled at ${nextOccurrence.toLocaleTimeString([], {
                hour: "numeric",
                minute: "2-digit",
              })}.`,
            });
            newReminders.push(reminderKey);
            continue;
          }

          const scheduledTime = Date.parse(item.scheduledAt);
          if (Number.isNaN(scheduledTime)) continue;

          if (scheduledTime <= now.getTime()) {
            const missedKey = `${scheduleKey}:missed`;
            if (sent.has(missedKey)) continue;
            new Notification(`Missed schedule: ${item.title}`, {
              body: `The ${item.platform} post was scheduled for ${new Date(
                scheduledTime,
              ).toLocaleString()}. Review it in your calendar.`,
            });
            newReminders.push(missedKey);
          } else if (scheduledTime <= soon.getTime()) {
            const upcomingKey = `${scheduleKey}:upcoming`;
            if (sent.has(upcomingKey)) continue;
            new Notification(`Coming up: ${item.title}`, {
              body: `${item.platform} is scheduled at ${new Date(
                scheduledTime,
              ).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}.`,
            });
            newReminders.push(upcomingKey);
          }
        }

        if (newReminders.length > 0) {
          const updated = [...sent, ...newReminders].slice(-500);
          window.localStorage.setItem(SENT_KEY, JSON.stringify(updated));
        }
        setState((current) => ({ ...current, error: null }));
      } catch (caught) {
        setState((current) => ({
          ...current,
          error:
            caught instanceof Error
              ? `Unable to process reminders: ${caught.message}`
              : "Unable to process reminders.",
        }));
      }
    }

    checkSchedules();
    const intervalId = window.setInterval(checkSchedules, 60_000);
    return () => window.clearInterval(intervalId);
  }, [enabled, items]);

  return {
    enabled,
    error,
    enableReminders,
    supported: typeof Notification !== "undefined",
  };
}
