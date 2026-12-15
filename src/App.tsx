import { useState } from "react";

import ContentForm from "./components/ContentForm";
import ContentList from "./components/ContentList";

import { useContents } from "./hooks/useContents";

import type { ContentStatus } from "./types/models";
import { CONTENT_STATUSES } from "./types/models";

import "./index.css";

type StatusFilter = "All" | ContentStatus;

function getScheduleTime(date: string | null): number {
  if (!date) return Number.POSITIVE_INFINITY;

  const timestamp = Date.parse(date);
  return Number.isNaN(timestamp) ? Number.POSITIVE_INFINITY : timestamp;
}

export default function App() {
  const {
    items,
    addContent,
    updateContent,
    updateStatus,
    deleteContent,
    storageError,
    validationError,
  } = useContents();

  const [filter, setFilter] = useState<StatusFilter>("All");
  const [search, setSearch] = useState("");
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
    <main className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-violet-700">
              CreatorFlow
            </h1>
            <p className="mt-1 text-slate-500">
              Manage your content. Stay consistent.
            </p>
          </div>

          <span className="w-fit rounded-full bg-violet-100 px-3 py-2 text-sm font-bold text-violet-800">
            Creator workspace
          </span>
        </header>

        {storageError && (
          <div
            className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800"
            role="alert"
          >
            {storageError}
          </div>
        )}

        {validationError && (
          <div
            className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800"
            role="alert"
          >
            {validationError}
          </div>
        )}

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold">Content overview</h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="mb-2 text-sm text-slate-500">Total content</p>
              <h3 className="text-3xl font-bold">{totalContent}</h3>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="mb-2 text-sm text-slate-500">Ideas</p>
              <h3 className="text-3xl font-bold">{totalIdeas}</h3>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="mb-2 text-sm text-slate-500">Scheduled</p>
              <h3 className="text-3xl font-bold">{totalScheduled}</h3>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="mb-2 text-sm text-slate-500">Published</p>
              <h3 className="text-3xl font-bold">{totalPublished}</h3>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 items-start gap-6 md:grid-cols-[280px_minmax(0,1fr)]">
          <ContentForm onAdd={addContent} />

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:items-center">
              <div>
                <h2 className="text-xl font-semibold">Your content</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {filteredItems.length}{" "}
                  {filteredItems.length === 1 ? "item" : "items"} found
                </p>
              </div>

              <input
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search title or platform"
                aria-label="Search content by title or platform"
              />

              <select
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-200 sm:w-auto sm:min-w-40"
                value={filter}
                onChange={(event) =>
                  setFilter(event.target.value as StatusFilter)
                }
                aria-label="Filter content by status"
              >
                <option value="All">All content</option>

                {CONTENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <select
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-200 sm:w-auto"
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
            </div>

            <ContentList
              items={filteredItems}
              onEdit={updateContent}
              onStatusChange={updateStatus}
              onDelete={deleteContent}
              emptyMessage={
                normalizedSearch || filter !== "All"
                  ? "Try changing the search or status filter."
                  : "Create your first content item to get started."
              }
            />
          </div>
        </section>
      </div>
    </main>
  );
}
