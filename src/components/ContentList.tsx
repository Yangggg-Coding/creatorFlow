import { useState, type FormEvent } from "react";

import type {
  ContentItem,
  ContentStatus,
  CreateContentInput,
  Platform,
} from "../types/models";

import {
  CONTENT_STATUSES,
  isPlatform,
  PLATFORMS,
} from "../types/models";

interface ContentListProps {
  items: ContentItem[];
  onEdit: (id: string, input: CreateContentInput) => void;
  onStatusChange: (id: string, status: ContentStatus) => void;
  onDelete: (id: string) => void;
  emptyMessage: string;
}

function formatDate(date: string | null): string {
  if (!date) return "Not scheduled";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleString();
}

function toLocalDateTime(date: string | null): string {
  if (!date) return "";

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "";

  const localDate = new Date(
    parsedDate.getTime() - parsedDate.getTimezoneOffset() * 60_000,
  );
  return localDate.toISOString().slice(0, 16);
}

function ContentCard({
  item,
  onEdit,
  onStatusChange,
  onDelete,
}: {
  item: ContentItem;
  onEdit: ContentListProps["onEdit"];
  onStatusChange: ContentListProps["onStatusChange"];
  onDelete: ContentListProps["onDelete"];
}) {
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [title, setTitle] = useState(item.title);
  const [platform, setPlatform] = useState<Platform>(item.platform);
  const [scheduledAt, setScheduledAt] = useState(
    toLocalDateTime(item.scheduledAt),
  );
  const [editError, setEditError] = useState<string | null>(null);

  function startEditing(): void {
    setTitle(item.title);
    setPlatform(item.platform);
    setScheduledAt(toLocalDateTime(item.scheduledAt));
    setEditError(null);
    setConfirmingDelete(false);
    setEditing(true);
  }

  function saveEdit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setEditError("Enter a title.");
      return;
    }

    if (trimmedTitle.length > 100) {
      setEditError("Title must be 100 characters or fewer.");
      return;
    }

    if (!isPlatform(platform)) {
      setEditError("Select a valid platform.");
      return;
    }

    onEdit(item.id, {
      title: trimmedTitle,
      platform,
      scheduledAt: scheduledAt || null,
    });
    setEditing(false);
  }

  if (editing) {
    return (
      <article className="rounded-xl border border-violet-200 bg-violet-50/40 p-4">
        <form className="grid gap-3" onSubmit={saveEdit} noValidate>
          <label className="grid gap-1 text-sm font-semibold text-slate-700">
            Title
            <input
              className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal text-slate-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={100}
              required
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold text-slate-700">
            Platform
            <select
              className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal text-slate-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
              value={platform}
              onChange={(event) =>
                setPlatform(event.target.value as Platform)
              }
            >
              {PLATFORMS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-1 text-sm font-semibold text-slate-700">
            Schedule
            <input
              className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal text-slate-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
              type="datetime-local"
              value={scheduledAt}
              onChange={(event) => setScheduledAt(event.target.value)}
            />
          </label>

          {editError && (
            <p className="text-sm font-medium text-red-700" role="alert">
              {editError}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              className="min-h-10 rounded-lg bg-violet-700 px-3 py-2 text-sm font-semibold text-white hover:bg-violet-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700"
              type="submit"
            >
              Save changes
            </button>
            <button
              className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500"
              type="button"
              onClick={() => setEditing(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      </article>
    );
  }

  return (
    <article className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center">
      <div className="min-w-0">
        <span className="inline-block rounded-full bg-violet-100 px-2 py-1 text-xs font-bold text-violet-800">
          {item.platform}
        </span>

        <h3 className="mt-2 wrap-break-words font-semibold text-slate-900">
          {item.title}
        </h3>

        <p className="mt-1 text-sm text-slate-600">
          Scheduled: {formatDate(item.scheduledAt)}
        </p>

        <small className="mt-1 block text-xs text-slate-500">
          Created: {new Date(item.createdAt).toLocaleDateString()}
        </small>
      </div>

      <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
        <select
          className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-200 sm:w-36"
          aria-label={`Status for ${item.title}`}
          value={item.status}
          onChange={(event) =>
            onStatusChange(item.id, event.target.value as ContentStatus)
          }
        >
          {CONTENT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <button
          className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
          type="button"
          onClick={startEditing}
        >
          Edit
        </button>

        {confirmingDelete ? (
          <div
            className="flex items-center gap-2"
            role="group"
            aria-label={`Confirm deletion of ${item.title}`}
          >
            <button
              className="min-h-11 rounded-lg bg-red-700 px-3 py-2 font-semibold text-white transition hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
              type="button"
              onClick={() => onDelete(item.id)}
            >
              Delete item
            </button>
            <button
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500"
              type="button"
              onClick={() => setConfirmingDelete(false)}
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            className="min-h-11 rounded-lg bg-red-50 px-3 py-2 font-semibold text-red-700 transition hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
            type="button"
            onClick={() => setConfirmingDelete(true)}
          >
            Delete
          </button>
        )}
      </div>
    </article>
  );
}

export default function ContentList({
  items,
  onEdit,
  onStatusChange,
  onDelete,
  emptyMessage,
}: ContentListProps) {
  if (items.length === 0) {
    return (
      <div className="px-5 py-9 text-center text-slate-500">
        <h3 className="mb-2 font-semibold text-slate-900">
          No matching content
        </h3>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {items.map((item) => (
        <ContentCard
          key={item.id}
          item={item}
          onEdit={onEdit}
          onStatusChange={onStatusChange}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
