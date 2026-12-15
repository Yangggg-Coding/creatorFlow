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
    <main className="app-container">
      <header className="app-header">
        <div>
          <h1>CreatorFlow</h1>
          <p>Manage your content. Stay consistent.</p>
        </div>

        <span className="app-tag">Creator workspace</span>
      </header>

      {storageError && (
        <div className="storage-error" role="alert">
          {storageError}
        </div>
      )}

      {validationError && (
        <div className="validation-error" role="alert">
          {validationError}
        </div>
      )}

      <section className="dashboard-section">
        <h2>Content overview</h2>

        <div className="stats-grid">
          <div className="stat-card">
            <p>Total content</p>
            <h3>{totalContent}</h3>
          </div>

          <div className="stat-card">
            <p>Ideas</p>
            <h3>{totalIdeas}</h3>
          </div>

          <div className="stat-card">
            <p>Scheduled</p>
            <h3>{totalScheduled}</h3>
          </div>

          <div className="stat-card">
            <p>Published</p>
            <h3>{totalPublished}</h3>
          </div>
        </div>
      </section>

      <section className="workspace">
        <ContentForm onAdd={addContent} />

        <div className="content-section">
          <div className="section-heading">
            <div>
              <h2>Your content</h2>
              <p>{filteredItems.length} items found</p>
            </div>

            <select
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
    </main>
  );
}
