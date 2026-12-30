import { useState, type FormEvent } from "react";

import type { ContentItem, CreateContentInput } from "../types/models";
import { RECURRENCES } from "../types/models";
import { getOccurrences } from "../lib/recurrence";
import { getScheduleValidationError } from "../lib/scheduleValidation";

interface CalendarViewProps {
  items: ContentItem[];
  onEdit: (id: string, input: CreateContentInput) => void;
}

function getDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getMonthDays(month: Date): Date[] {
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const gridStart = new Date(
    firstDay.getFullYear(),
    firstDay.getMonth(),
    1 - firstDay.getDay(),
  );

  return Array.from(
    { length: 42 },
    (_, index) =>
      new Date(
        gridStart.getFullYear(),
        gridStart.getMonth(),
        gridStart.getDate() + index,
      ),
  );
}

function toLocalDateTime(date: Date): string {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
}

export default function CalendarView({ items, onEdit }: CalendarViewProps) {
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [editing, setEditing] = useState<{
    item: ContentItem;
    scheduledAt: string;
    recurrence: NonNullable<ContentItem["recurrence"]>;
  } | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const monthLabel = visibleMonth.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
  const scheduledByDate = new Map<
    string,
    Array<{ item: ContentItem; date: Date }>
  >();
  const days = getMonthDays(visibleMonth);
  const rangeStart = new Date(days[0].getFullYear(), days[0].getMonth(), days[0].getDate());
  const lastDay = days[days.length - 1];
  const rangeEnd = new Date(
    lastDay.getFullYear(),
    lastDay.getMonth(),
    lastDay.getDate() + 1,
  );

  for (const item of items) {
    for (const date of getOccurrences(item, rangeStart, rangeEnd)) {
      const dateKey = getDateKey(date);
      const scheduledItems = scheduledByDate.get(dateKey) ?? [];
      scheduledItems.push({ item, date });
      scheduledByDate.set(dateKey, scheduledItems);
    }
  }

  for (const scheduledItems of scheduledByDate.values()) {
    scheduledItems.sort(
      (first, second) => first.date.getTime() - second.date.getTime(),
    );
  }

  const weekdayLabels = Array.from({ length: 7 }, (_, index) =>
    new Date(2024, 0, 7 + index).toLocaleDateString(undefined, {
      weekday: "short",
    }),
  );
  const hasScheduledContent = days.some(
    (day) =>
      day.getMonth() === visibleMonth.getMonth() &&
      day.getFullYear() === visibleMonth.getFullYear() &&
      (scheduledByDate.get(getDateKey(day))?.length ?? 0) > 0,
  );

  function saveCalendarEdit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!editing) return;

    const error = getScheduleValidationError(editing.scheduledAt);
    if (error) {
      setEditError(error);
      return;
    }

    onEdit(editing.item.id, {
      title: editing.item.title,
      platform: editing.item.platform,
      scheduledAt: new Date(editing.scheduledAt).toISOString(),
      caption: editing.item.caption ?? "",
      mediaUrl: editing.item.mediaUrl ?? "",
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      recurrence: editing.recurrence,
    });
    setEditing(null);
    setEditError(null);
  }

  return (
    <section
      className="p-3 sm:p-5"
      aria-labelledby="calendar-month-heading"
      aria-label="Scheduled content calendar"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <button
          className="min-h-10 rounded-md border border-[#d5ded9] bg-white px-3 text-sm font-medium text-[#44544c] hover:bg-[#f4f6f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          type="button"
          onClick={() =>
            setVisibleMonth(
              (month) =>
                new Date(month.getFullYear(), month.getMonth() - 1, 1),
            )
          }
          aria-label="Previous month"
        >
          Previous
        </button>
        <h3
          className="text-base font-semibold text-[#182722]"
          id="calendar-month-heading"
        >
          {monthLabel}
        </h3>
        <button
          className="min-h-10 rounded-md border border-[#d5ded9] bg-white px-3 text-sm font-medium text-[#44544c] hover:bg-[#f4f6f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          type="button"
          onClick={() =>
            setVisibleMonth(
              (month) =>
                new Date(month.getFullYear(), month.getMonth() + 1, 1),
            )
          }
          aria-label="Next month"
        >
          Next
        </button>
      </div>

      <div
        className="mb-1 grid grid-cols-7 gap-px text-center text-xs font-semibold text-[#687770]"
        aria-hidden="true"
      >
        {weekdayLabels.map((weekday, index) => (
          <div className="py-2" key={`${weekday}-${index}`}>
            {weekday}
          </div>
        ))}
      </div>

      <ol
        className="grid grid-cols-7 gap-px overflow-hidden rounded-lg border border-[#dce4df] bg-[#dce4df]"
        aria-label={monthLabel}
      >
        {days.map((day) => {
          const dateKey = getDateKey(day);
          const scheduledItems = scheduledByDate.get(dateKey) ?? [];
          const isCurrentMonth = day.getMonth() === visibleMonth.getMonth();

          return (
            <li
              className={`min-h-24 min-w-0 bg-white p-1.5 sm:min-h-32 sm:p-2 ${
                isCurrentMonth ? "" : "bg-[#f8faf8] text-[#89968f]"
              }`}
              key={dateKey}
              aria-label={day.toLocaleDateString(undefined, {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            >
              <time
                className={`mb-1 block text-xs font-medium ${
                  isCurrentMonth ? "text-[#44544c]" : "text-[#89968f]"
                }`}
                dateTime={dateKey}
              >
                {day.getDate()}
              </time>
              <ul className="grid gap-1">
                {scheduledItems.map(({ item, date }) => (
                  <li
                    className="overflow-hidden rounded bg-emerald-50 px-1.5 py-1 text-[10px] leading-tight text-emerald-900 sm:px-2 sm:text-xs"
                    key={item.id}
                    title={`${item.title} (${item.platform})${item.recurrence && item.recurrence !== "none" ? `, repeats ${item.recurrence}` : ""}`}
                  >
                    <span className="block font-semibold">
                      {date.toLocaleTimeString(undefined, {
                        hour: "numeric",
                        minute: "2-digit",
                      })}{" "}
                      · {item.platform}
                    </span>
                    <span className="block wrap-break-word" aria-label={`${item.platform}: ${item.title}`}>
                      {item.title}
                      {item.recurrence && item.recurrence !== "none" ? " · repeats" : ""}
                    </span>
                    <button
                      className="mt-1 min-h-7 rounded px-1 text-[10px] font-semibold underline focus-visible:outline-2 focus-visible:outline-emerald-700 sm:text-xs"
                      type="button"
                      aria-label={`Edit schedule for ${item.title}`}
                      onClick={() => {
                        setEditing({
                          item,
                          scheduledAt: toLocalDateTime(date),
                          recurrence: item.recurrence ?? "none",
                        });
                        setEditError(null);
                      }}
                    >
                      Edit schedule
                    </button>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
      {!hasScheduledContent && (
        <p className="mt-4 text-center text-sm text-[#718078]">
          No scheduled posts this month.
        </p>
      )}
      {editing && (
        <form
          className="mt-4 grid gap-3 rounded-lg border border-[#dce4df] bg-[#f8faf8] p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_auto]"
          onSubmit={saveCalendarEdit}
        >
          <label className="grid gap-1 text-sm font-medium text-[#44544c]">
            Schedule for {editing.item.title}
            <input
              className="min-h-10 rounded-md border border-[#d5ded9] bg-white px-3 text-sm"
              type="datetime-local"
              value={editing.scheduledAt}
              onChange={(event) =>
                setEditing({ ...editing, scheduledAt: event.target.value })
              }
            />
            <span className="text-xs font-normal text-[#718078]">
              {Intl.DateTimeFormat().resolvedOptions().timeZone}
            </span>
          </label>
          <label className="grid content-start gap-1 text-sm font-medium text-[#44544c]">
            Recurrence
            <select
              className="min-h-10 rounded-md border border-[#d5ded9] bg-white px-3 text-sm"
              value={editing.recurrence}
              onChange={(event) =>
                setEditing({
                  ...editing,
                  recurrence: event.target.value as typeof editing.recurrence,
                })
              }
            >
              {RECURRENCES.map((recurrence) => (
                <option key={recurrence} value={recurrence}>
                  {recurrence === "none"
                    ? "Does not repeat"
                    : `Repeats ${recurrence}`}
                </option>
              ))}
            </select>
          </label>
          <button
            className="min-h-10 self-start rounded-md bg-[#183d32] px-3 text-sm font-semibold text-white"
            type="submit"
          >
            Save schedule
          </button>
          <button
            className="min-h-10 self-start rounded-md border border-[#d5ded9] bg-white px-3 text-sm font-semibold text-[#44544c]"
            type="button"
            onClick={() => setEditing(null)}
          >
            Cancel
          </button>
          {editError && (
            <p className="text-sm font-medium text-red-700 sm:col-span-4" role="alert">
              {editError}
            </p>
          )}
        </form>
      )}
    </section>
  );
}
