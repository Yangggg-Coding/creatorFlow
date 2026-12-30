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
  RECURRENCES,
} from "../types/models";
import { getScheduleValidationError } from "../lib/scheduleValidation";

interface ContentListProps {
  items: ContentItem[];
  onEdit: (id: string, input: CreateContentInput) => void;
  onStatusChange: (id: string, status: ContentStatus) => void;
  onDelete: (id: string) => void;
  isLoading: boolean;
  emptyTitle: string;
  emptyMessage: string;
  onClearFilters?: () => void;
}

function getSafeMediaUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function isMissed(item: ContentItem): boolean {
  return (
    item.status === "Scheduled" &&
    Boolean(item.scheduledAt) &&
    Date.parse(item.scheduledAt ?? "") < Date.now()
  );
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
  const [caption, setCaption] = useState(item.caption ?? "");
  const [mediaUrl, setMediaUrl] = useState(item.mediaUrl ?? "");
  const [recurrence, setRecurrence] = useState(item.recurrence ?? "none");
  const [editError, setEditError] = useState<string | null>(null);
  const safeMediaUrl = getSafeMediaUrl(item.mediaUrl ?? "");

  function startEditing(): void {
    setTitle(item.title);
    setPlatform(item.platform);
    setScheduledAt(toLocalDateTime(item.scheduledAt));
    setCaption(item.caption ?? "");
    setMediaUrl(item.mediaUrl ?? "");
    setRecurrence(item.recurrence ?? "none");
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

    const scheduleError = getScheduleValidationError(scheduledAt);
    if (scheduleError) {
      setEditError(scheduleError);
      return;
    }

    if (mediaUrl.trim()) {
      try {
        const url = new URL(mediaUrl.trim());
        if (url.protocol !== "https:" && url.protocol !== "http:") {
          setEditError("Use an HTTP or HTTPS media URL.");
          return;
        }
      } catch {
        setEditError("Enter a valid media URL.");
        return;
      }
    }

    onEdit(item.id, {
      title: trimmedTitle,
      platform,
      scheduledAt: scheduledAt || null,
      caption: caption.trim(),
      mediaUrl: mediaUrl.trim(),
      timezone:
        item.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
      recurrence: scheduledAt ? recurrence : "none",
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
              className="min-h-11 w-full rounded-md border border-[#d5ded9] bg-white px-3 py-2 font-normal text-base text-[#182722] outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100 sm:text-sm"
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
              className="min-h-11 w-full rounded-md border border-[#d5ded9] bg-white px-3 py-2 font-normal text-base text-[#182722] outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100 sm:text-sm"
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
              className="min-h-11 w-full rounded-md border border-[#d5ded9] bg-white px-3 py-2 font-normal text-base text-[#182722] outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100 sm:text-sm"
              type="datetime-local"
              value={scheduledAt}
              onChange={(event) => setScheduledAt(event.target.value)}
            />
          </label>

          <label className="grid gap-1 text-sm font-medium text-[#44544c]">
            Recurrence
            <select
              className="min-h-11 w-full rounded-md border border-[#d5ded9] bg-white px-3 py-2 text-base sm:text-sm"
              value={recurrence}
              onChange={(event) =>
                setRecurrence(
                  event.target.value as typeof recurrence,
                )
              }
              disabled={!scheduledAt}
            >
              {RECURRENCES.map((option) => (
                <option key={option} value={option}>
                  {option === "none"
                    ? "Does not repeat"
                    : `Repeats ${option}`}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-1 text-sm font-medium text-[#44544c]">
            Caption
            <textarea
              className="min-h-20 w-full rounded-md border border-[#d5ded9] bg-white px-3 py-2 text-base sm:text-sm"
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              maxLength={2200}
            />
          </label>

          <label className="grid gap-1 text-sm font-medium text-[#44544c]">
            Media URL
            <input
              className="min-h-11 w-full rounded-md border border-[#d5ded9] bg-white px-3 py-2 text-base sm:text-sm"
              type="url"
              value={mediaUrl}
              onChange={(event) => setMediaUrl(event.target.value)}
              placeholder="https://…"
            />
          </label>
          <p className="text-xs text-[#718078]">
            Times use {item.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone}.
          </p>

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
    <article className="grid gap-4 border-b border-[#e7ece9] px-4 py-5 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-6 sm:px-5 sm:py-6">
      <div className="min-w-0">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-800">
          {item.platform}
        </span>

        <h3 className="mt-2 wrap-break-word text-sm font-semibold text-[#182722]">
          {item.title}
        </h3>

        <p className={`mt-2 text-xs ${isMissed(item) ? "font-semibold text-red-700" : "text-[#687770]"}`}>
          {item.scheduledAt
            ? `${isMissed(item) ? "Missed schedule" : "Scheduled"} ${formatDate(item.scheduledAt)}`
            : "No schedule set"}
        </p>
        {item.scheduledAt && item.recurrence && item.recurrence !== "none" && (
          <p className="mt-1 text-xs text-[#687770]">
            Repeats {item.recurrence} · {item.timezone ?? "local time"}
          </p>
        )}
        {item.caption && (
          <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm text-[#53645c]">
            {item.caption}
          </p>
        )}
        {safeMediaUrl && (
          <a
            className="mt-1 inline-block break-all text-xs text-emerald-800 underline"
            href={safeMediaUrl}
            target="_blank"
            rel="noreferrer"
          >
            View linked media
          </a>
        )}

        <small className="mt-1 block text-[11px] text-[#89968f]">
          Added {new Date(item.createdAt).toLocaleDateString()}
        </small>
      </div>

      <div className="grid grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap">
        <select
          className="col-span-2 min-h-11 w-full min-w-0 rounded-md border border-[#d5ded9] bg-white px-3 py-2 text-base text-[#34443c] outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100 sm:col-span-1 sm:min-w-32 sm:w-auto sm:min-h-9 sm:px-2.5 sm:py-1.5 sm:text-sm"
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
          className="min-h-11 rounded-md border border-[#d5ded9] bg-white px-3 py-2 text-sm font-medium text-[#44544c] transition hover:bg-[#f4f6f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 sm:min-h-9 sm:py-1.5"
          type="button"
          onClick={startEditing}
        >
          {isMissed(item) ? "Review missed schedule" : "Edit"}
        </button>

        {confirmingDelete ? (
          <div
            className="col-span-2 flex flex-wrap items-center gap-2 sm:col-span-1"
            role="group"
            aria-label={`Confirm deletion of ${item.title}`}
          >
            <button
              className="min-h-11 rounded-md bg-red-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 sm:min-h-9 sm:py-1.5"
              type="button"
              onClick={() => onDelete(item.id)}
            >
              Delete item
            </button>
            <button
              className="min-h-11 rounded-md border border-[#d5ded9] bg-white px-3 py-2 text-sm font-medium text-[#44544c] transition hover:bg-[#f4f6f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 sm:min-h-9 sm:py-1.5"
              type="button"
              onClick={() => setConfirmingDelete(false)}
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            className="min-h-11 rounded-md px-3 py-2 text-sm font-medium text-[#65736c] transition hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 sm:min-h-9 sm:px-2.5 sm:py-1.5"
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
  isLoading,
  emptyTitle,
  emptyMessage,
  onClearFilters,
}: ContentListProps) {
  if (isLoading) {
    return (
      <div
        className="grid gap-4 px-4 py-6 sm:px-5"
        role="status"
        aria-live="polite"
      >
        <span className="sr-only">Loading content</span>
        {[1, 2].map((row) => (
          <div
            key={row}
            className="grid gap-3 border-b border-[#e7ece9] pb-5 last:border-b-0 last:pb-0"
            aria-hidden="true"
          >
            <div className="h-3 w-20 animate-pulse rounded bg-[#e7ece9]" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-[#e7ece9]" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-[#f0f3f1]" />
          </div>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="px-4 py-12 text-center text-[#718078] sm:px-5">
        <h3 className="mb-2 text-sm font-semibold text-[#34443c]">
          {emptyTitle}
        </h3>
        <p>{emptyMessage}</p>
        {onClearFilters && (
          <button
            className="mt-4 min-h-11 rounded-md border border-[#d5ded9] bg-white px-4 py-2 text-sm font-semibold text-[#34443c] transition hover:bg-[#f4f6f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            type="button"
            onClick={onClearFilters}
          >
            Clear search and filters
          </button>
        )}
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
