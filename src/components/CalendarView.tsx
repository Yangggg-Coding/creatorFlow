import { useState } from "react";

import type { ContentItem } from "../types/models";

interface CalendarViewProps {
  items: ContentItem[];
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

export default function CalendarView({ items }: CalendarViewProps) {
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const monthLabel = visibleMonth.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
  const scheduledByDate = new Map<
    string,
    Array<{ item: ContentItem; date: Date }>
  >();

  for (const item of items) {
    if (!item.scheduledAt) continue;

    const date = new Date(item.scheduledAt);
    if (Number.isNaN(date.getTime())) continue;

    const dateKey = getDateKey(date);
    const scheduledItems = scheduledByDate.get(dateKey) ?? [];
    scheduledItems.push({ item, date });
    scheduledByDate.set(dateKey, scheduledItems);
  }

  for (const scheduledItems of scheduledByDate.values()) {
    scheduledItems.sort(
      (first, second) => first.date.getTime() - second.date.getTime(),
    );
  }

  const days = getMonthDays(visibleMonth);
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
                    aria-label={`${date.toLocaleTimeString(undefined, {
                      hour: "numeric",
                      minute: "2-digit",
                    })}, ${item.platform}: ${item.title}`}
                    title={`${item.title} (${item.platform})`}
                  >
                    <span className="block font-semibold">
                      {date.toLocaleTimeString(undefined, {
                        hour: "numeric",
                        minute: "2-digit",
                      })}{" "}
                      · {item.platform}
                    </span>
                    <span className="block wrap-break-word">{item.title}</span>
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
    </section>
  );
}
