import { useState } from "react";

import ContentForm from "./components/ContentForm";
import ContentList from "./components/ContentList";

import { useContents } from "./hooks/useContents";

import type { ContentStatus } from "./types/models";
import { CONTENT_STATUSES } from "./types/models";

import "./index.css";

type StatusFilter = "All" | ContentStatus;

export default function App() {
  const {
    items,
    addContent,
    updateStatus,
    deleteContent,
    storageError,
    validationError,
  } = useContents();

  const [filter, setFilter] = useState<StatusFilter>("All");

  // Filter the content based on its status.
  const filteredItems =
    filter === "All" ? items : items.filter((item) => item.status === filter);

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
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Your content</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {filteredItems.length} items found
                </p>
              </div>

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
            </div>

            <ContentList
              items={filteredItems}
              onStatusChange={updateStatus}
              onDelete={deleteContent}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
