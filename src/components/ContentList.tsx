import type {
  ContentItem,
  ContentStatus,
} from "../types/models";

import {
  CONTENT_STATUSES,
} from "../types/models";

interface ContentListProps {
  items: ContentItem[];
  onStatusChange: ( 
    id: string,
    status: ContentStatus
  ) => void;
  onDelete: (id: string) => void;
}

function formatDate(date: string | null): string {
  if (!date) return "Not scheduled";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleString();
}

export default function ContentList({
  items,
  onStatusChange,
  onDelete,
}: ContentListProps) {
  if (items.length === 0) {
    return (
      <div className="px-5 py-9 text-center text-slate-500">
        <h3 className="mb-2 font-semibold text-slate-900">No content found</h3>
        <p>Start by creating your first content item.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {items.map((item) => (
        <article
          className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
          key={item.id}
        >
          <div className="min-w-0">
            <div>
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
                Created:{" "}
                {new Date(item.createdAt).toLocaleDateString()}
              </small>
            </div>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <select
              className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-200 sm:w-36"
              aria-label={`Status for ${item.title}`}
              value={item.status}
              onChange={(event) =>
                onStatusChange(
                  item.id,
                  event.target.value as ContentStatus
                )
              }
            >
              {CONTENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="min-h-11 rounded-lg bg-red-50 px-3 py-2 font-semibold text-red-700 transition hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
              onClick={() => onDelete(item.id)}
            >
              Delete
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}