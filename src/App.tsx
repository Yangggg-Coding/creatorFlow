import { useEffect, useState } from "react";

import CalendarView from "./components/CalendarView";
import ContentForm from "./components/ContentForm";
import ContentList from "./components/ContentList";

import { useContents } from "./hooks/useContents";
import { useBrowserReminders } from "./hooks/useBrowserReminders";

import type { ContentStatus } from "./types/models";
import { CONTENT_STATUSES } from "./types/models";

import "./index.css";

type StatusFilter = "All" | ContentStatus;
type ContentView = "list" | "calendar";

function getScheduleTime(date: string | null): number {
  if (!date) return Number.POSITIVE_INFINITY;

  const timestamp = Date.parse(date);
  return Number.isNaN(timestamp) ? Number.POSITIVE_INFINITY : timestamp;
}

export default function App() {
  const [currentTime, setCurrentTime] = useState<number | null>(null);
  const {
    items,
    addContent,
    updateContent,
    updateStatus,
    deleteContent,
    isLoading,
    storageError,
    validationError,
  } = useContents();
  const {
    enabled: remindersEnabled,
    error: reminderError,
    enableReminders,
    supported: notificationsSupported,
  } = useBrowserReminders(items);
  useEffect(() => {
    const initialUpdate = window.setTimeout(
      () => setCurrentTime(Date.now()),
      0,
    );
    const intervalId = window.setInterval(
      () => setCurrentTime(Date.now()),
      60_000,
    );
    return () => {
      window.clearTimeout(initialUpdate);
      window.clearInterval(intervalId);
    };
  }, []);
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const missedCount = items.filter(
    (item) =>
      currentTime !== null &&
      item.status === "Scheduled" &&
      item.scheduledAt !== null &&
      Date.parse(item.scheduledAt) < currentTime,
  ).length;

  const [filter, setFilter] = useState<StatusFilter>("All");
  const [search, setSearch] = useState("");
  const [contentView, setContentView] = useState<ContentView>("list");
  const [sortOrder, setSortOrder] = useState<
    "newest" | "oldest" | "title" | "schedule"
  >("newest");

  const normalizedSearch = search.trim().toLocaleLowerCase();
  const filteredItems = items
    .filter((item) => {
      const matchesStatus = filter === "All" || item.status === filter;
      const matchesSearch =
        !normalizedSearch ||
        item.title.toLocaleLowerCase().includes(normalizedSearch) ||
        item.platform.toLocaleLowerCase().includes(normalizedSearch);

      return matchesStatus && matchesSearch;
    })
    .slice()
    .sort((first, second) => {
      if (sortOrder === "title") {
        return first.title.localeCompare(second.title);
      }

      if (sortOrder === "schedule") {
        const firstSchedule = getScheduleTime(first.scheduledAt);
        const secondSchedule = getScheduleTime(second.scheduledAt);
        return firstSchedule === secondSchedule
          ? 0
          : firstSchedule - secondSchedule;
      }

      const createdAtDifference =
        new Date(first.createdAt).getTime() -
        new Date(second.createdAt).getTime();
      return sortOrder === "newest"
        ? -createdAtDifference
        : createdAtDifference;
    });

  // Calculate dashboard statistics.
  const totalContent = items.length;

  const totalIdeas = items.filter((item) => item.status === "Idea").length;

  const totalScheduled = items.filter(
    (item) => item.status === "Scheduled",
  ).length;

  const totalPublished = items.filter(
    (item) => item.status === "Published",
  ).length;

  return (
    <main className="min-h-screen bg-[#f4f6f5] font-sans text-[#182722]">
      <div className="mx-auto w-full max-w-7xl px-3 py-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-6 lg:px-8">
        <header className="mb-7 flex flex-col gap-4 border-b border-[#dce4df] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div
              className="grid size-10 place-items-center rounded-lg bg-[#183d32] text-sm font-bold tracking-wide text-white"
              aria-hidden="true"
            >
              CF
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight">
                CreatorFlow
              </h1>
              <p className="mt-0.5 text-sm text-[#687770]">
                Publishing workspace
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#53645c]">
            <span className="flex items-center gap-2">
              <span
                className="size-2 rounded-full bg-emerald-600"
                aria-hidden="true"
              />
              Local workspace
            </span>
            <span aria-label={`Timezone: ${timezone}`}>{timezone}</span>
            <button
              className="min-h-9 rounded-md border border-[#d5ded9] bg-white px-3 text-xs font-semibold text-[#44544c] hover:bg-[#f4f6f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              type="button"
              onClick={() => void enableReminders()}
              disabled={remindersEnabled}
            >
              {remindersEnabled
                ? "Browser reminders on"
                : notificationsSupported
                  ? "Enable browser reminders"
                  : "Notifications unsupported"}
            </button>
          </div>
        </header>

        {storageError && (
          <div
            className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            role="alert"
          >
            {storageError}
          </div>
        )}

        {validationError && (
          <div
            className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            role="alert"
          >
            {validationError}
          </div>
        )}

        {reminderError && (
          <div
            className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
            role="alert"
          >
            {reminderError}
          </div>
        )}

        {missedCount > 0 && (
          <div
            className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
            role="status"
          >
            {missedCount} scheduled {missedCount === 1 ? "post is" : "posts are"} past due. Review and edit the missed schedule in the content list or calendar.
          </div>
        )}

        <section className="mb-7 overflow-hidden rounded-xl border border-[#dce4df] bg-white">
          <div className="border-b border-[#e7ece9] px-5 py-4">
            <h2 className="text-sm font-semibold">Overview</h2>
            <p className="mt-1 text-xs text-[#718078]">
              Your content at a glance
            </p>
          </div>

          <div className="grid grid-cols-2 divide-x divide-y divide-[#e7ece9] sm:grid-cols-4 sm:divide-y-0">
            <div className="px-5 py-4">
              <p className="text-xs font-medium uppercase tracking-wide text-[#718078]">
                Total items
              </p>
              <h3 className="mt-2 text-2xl font-semibold tabular-nums">
                {isLoading ? "—" : totalContent}
              </h3>
            </div>

            <div className="px-5 py-4">
              <p className="text-xs font-medium uppercase tracking-wide text-[#718078]">
                Ideas
              </p>
              <h3 className="mt-2 text-2xl font-semibold tabular-nums">
                {isLoading ? "—" : totalIdeas}
              </h3>
            </div>

            <div className="px-5 py-4">
              <p className="text-xs font-medium uppercase tracking-wide text-[#718078]">
                Scheduled
              </p>
              <h3 className="mt-2 text-2xl font-semibold tabular-nums">
                {isLoading ? "—" : totalScheduled}
              </h3>
            </div>

            <div className="px-5 py-4">
              <p className="text-xs font-medium uppercase tracking-wide text-[#718078]">
                Published
              </p>
              <h3 className="mt-2 text-2xl font-semibold tabular-nums">
                {isLoading ? "—" : totalPublished}
              </h3>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
          <ContentForm onAdd={addContent} />

          <div
            className="min-w-0 rounded-xl border border-[#dce4df] bg-white"
            aria-busy={isLoading}
          >
            <div className="border-b border-[#e7ece9] px-5 py-4">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold">Content library</h2>
                  <p className="mt-1 text-xs text-[#718078]">
                  {isLoading
                    ? "Loading library…"
                    : `${filteredItems.length} ${filteredItems.length === 1 ? "item" : "items"} found`}
                  </p>
                </div>
                <div
                  className="flex shrink-0 rounded-md border border-[#d5ded9] p-0.5"
                  role="group"
                  aria-label="Content view"
                >
                  <button
                    className={`min-h-9 rounded px-2.5 text-sm font-medium ${
                      contentView === "list"
                        ? "bg-[#183d32] text-white"
                        : "text-[#44544c] hover:bg-[#f4f6f5]"
                    }`}
                    type="button"
                    aria-label="List view"
                    aria-pressed={contentView === "list"}
                    onClick={() => setContentView("list")}
                  >
                    List
                  </button>
                  <button
                    className={`min-h-9 rounded px-2.5 text-sm font-medium ${
                      contentView === "calendar"
                        ? "bg-[#183d32] text-white"
                        : "text-[#44544c] hover:bg-[#f4f6f5]"
                    }`}
                    type="button"
                    aria-label="Calendar view"
                    aria-pressed={contentView === "calendar"}
                    onClick={() => setContentView("calendar")}
                  >
                    Calendar
                  </button>
                </div>
              </div>

              <div
                className={`grid grid-cols-1 gap-2 sm:grid-cols-2 ${
                  contentView === "list"
                    ? "lg:grid-cols-[minmax(0,1fr)_150px_160px]"
                    : "lg:grid-cols-[minmax(0,1fr)_150px]"
                }`}
              >
                <input
                  className="min-h-11 min-w-0 rounded-md border border-[#d5ded9] bg-[#fbfcfb] px-3 py-2 text-base text-[#182722] outline-none transition placeholder:text-[#89968f] focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100 sm:col-span-2 sm:text-sm lg:col-span-1"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search title or platform"
                  aria-label="Search content by title or platform"
                />

                <select
                  className="min-h-11 min-w-0 rounded-md border border-[#d5ded9] bg-white px-3 py-2 text-base text-[#34443c] outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100 sm:text-sm"
                  value={filter}
                  onChange={(event) =>
                    setFilter(event.target.value as StatusFilter)
                  }
                  aria-label="Filter content by status"
                >
                  <option value="All">All statuses</option>

                  {CONTENT_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                {contentView === "list" && (
                  <select
                    className="min-h-11 min-w-0 rounded-md border border-[#d5ded9] bg-white px-3 py-2 text-base text-[#34443c] outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100 sm:text-sm"
                    value={sortOrder}
                    onChange={(event) =>
                      setSortOrder(
                        event.target.value as
                          | "newest"
                          | "oldest"
                          | "title"
                          | "schedule",
                      )
                    }
                    aria-label="Sort content"
                  >
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                    <option value="title">Title A–Z</option>
                    <option value="schedule">Earliest schedule</option>
                  </select>
                )}
              </div>
            </div>

            {contentView === "calendar" ? (
              <CalendarView items={filteredItems} onEdit={updateContent} />
            ) : (
              <ContentList
                items={filteredItems}
                onEdit={updateContent}
                onStatusChange={updateStatus}
                onDelete={deleteContent}
                isLoading={isLoading}
                emptyTitle={
                  items.length === 0
                    ? "Your library is empty"
                    : "No matching content"
                }
                emptyMessage={
                  normalizedSearch || filter !== "All"
                    ? "Try changing the search or status filter."
                    : "Create your first content item to get started."
                }
                onClearFilters={
                  items.length > 0 && filteredItems.length === 0
                    ? () => {
                        setSearch("");
                        setFilter("All");
                      }
                    : undefined
                }
              />
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
