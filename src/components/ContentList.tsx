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

  return parsedDate.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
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
      <article className="rounded-md border border-[#dce4df] bg-[#f8faf8] p-4">
        <form className="grid gap-3" onSubmit={saveEdit} noValidate>
          <label className="grid gap-1 text-sm font-medium text-[#44544c]">
            Title
            <input
              className="min-h-10 w-full rounded-md border border-[#d5ded9] bg-white px-3 py-2 font-normal text-[#182722] outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={100}
              required
            />
          </label>

          <label className="grid gap-1 text-sm font-medium text-[#44544c]">
            Platform
            <select
              className="min-h-10 w-full rounded-md border border-[#d5ded9] bg-white px-3 py-2 font-normal text-[#182722] outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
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

          <label className="grid gap-1 text-sm font-medium text-[#44544c]">
            Schedule
            <input
              className="min-h-10 w-full rounded-md border border-[#d5ded9] bg-white px-3 py-2 font-normal text-[#182722] outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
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
              className="min-h-9 rounded-md bg-[#183d32] px-3 py-2 text-sm font-semibold text-white hover:bg-[#245344] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              type="submit"
            >
              Save changes
            </button>
            <button
              className="min-h-9 rounded-md border border-[#d5ded9] bg-white px-3 py-2 text-sm font-semibold text-[#44544c] hover:bg-[#f4f6f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500"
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
    <article className="grid gap-4 border-b border-[#e7ece9] px-5 py-6 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-6">
      <div className="min-w-0">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-800">
          {item.platform}
        </span>

        <h3 className="mt-2 wrap-break-word text-sm font-semibold text-[#182722]">
          {item.title}
        </h3>

        <p className="mt-2 text-xs text-[#687770]">
          {item.scheduledAt
            ? `Scheduled ${formatDate(item.scheduledAt)}`
            : "No schedule set"}
        </p>

        <small className="mt-1 block text-[11px] text-[#89968f]">
          Added {new Date(item.createdAt).toLocaleDateString()}
        </small>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          className="min-h-9 min-w-32 rounded-md border border-[#d5ded9] bg-white px-2.5 py-1.5 text-sm text-[#34443c] outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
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
          className="min-h-9 rounded-md border border-[#d5ded9] bg-white px-3 py-1.5 text-sm font-medium text-[#44544c] transition hover:bg-[#f4f6f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          type="button"
          onClick={startEditing}
        >
          Edit
        </button>

        {confirmingDelete ? (
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label={`Confirm deletion of ${item.title}`}
          >
            <button
              className="min-h-9 rounded-md bg-red-700 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
              type="button"
              onClick={() => onDelete(item.id)}
            >
              Delete item
            </button>
            <button
              className="min-h-9 rounded-md border border-[#d5ded9] bg-white px-3 py-1.5 text-sm font-medium text-[#44544c] transition hover:bg-[#f4f6f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500"
              type="button"
              onClick={() => setConfirmingDelete(false)}
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            className="min-h-9 rounded-md px-2.5 py-1.5 text-sm font-medium text-[#65736c] transition hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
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
      <div className="px-5 py-12 text-center text-[#718078]">
        <h3 className="mb-2 text-sm font-semibold text-[#34443c]">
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
