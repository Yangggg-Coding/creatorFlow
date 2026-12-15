import type {
  ContentItem,
  contentStatus,
} from "../types/models";

import {
  CONTENT_STATUSES,
} from "../types/models";

interface ContentListProps {
  items: ContentItem[];
  onStatusChange: ( 
    id: string,
    status: contentStatus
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
      <div className="empty-state">
        <h3>No content found</h3>
        <p>Start by creating your first content item.</p>
      </div>
    );
  }

  return (
    <div className="content-list">
      {items.map((item) => (
        <article className="content-card" key={item.id}>
          <div className="content-card-info">
            <div>
              <span className="platform-label">
                {item.platform}
              </span>

              <h3>{item.title}</h3>

              <p>
                Scheduled: {formatDate(item.scheduledAt)}
              </p>

              <small>
                Created:{" "}
                {new Date(item.createdAt).toLocaleDateString()}
              </small>
            </div>
          </div>

          <div className="content-card-actions">
            <select
              aria-label={`Status for ${item.title}`}
              value={item.status}
              onChange={(event) =>
                onStatusChange(
                  item.id,
                  event.target.value as contentStatus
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
              className="delete-button"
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