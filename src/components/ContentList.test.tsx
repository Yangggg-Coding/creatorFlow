import { fireEvent, render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";

import ContentList from "./ContentList";
import { getScheduleValidationError } from "../lib/scheduleValidation";
import type { ContentItem } from "../types/models";

const item: ContentItem = {
  id: "content-1",
  title: "Test post",
  platform: "Instagram",
  status: "Idea",
  scheduledAt: null,
  createdAt: "2026-12-14T08:00:00.000Z",
};

function renderList(
  overrides: Partial<ComponentProps<typeof ContentList>> = {},
) {
  return render(
    <ContentList
      items={[item]}
      onEdit={vi.fn()}
      onStatusChange={vi.fn()}
      onDelete={vi.fn()}
      isLoading={false}
      emptyTitle="Your library is empty"
      emptyMessage="Add an item to get started."
      {...overrides}
    />,
  );
}

describe("ContentList", () => {
  it("announces loading while content is being prepared", () => {
    renderList({ items: [], isLoading: true });

    expect(screen.getByRole("status")).toHaveTextContent("Loading content");
  });

  it("shows a clear empty state and exposes filter recovery when provided", () => {
    const onClearFilters = vi.fn();
    renderList({
      items: [],
      emptyTitle: "No matching content",
      emptyMessage: "Try a different search.",
      onClearFilters,
    });

    expect(
      screen.getByRole("heading", { name: "No matching content" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Try a different search.")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Clear search and filters" }),
    );
    expect(onClearFilters).toHaveBeenCalledOnce();
  });

  it("confirms deletion before invoking the delete action", () => {
    const onDelete = vi.fn();
    renderList({ onDelete });

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete item" }));

    expect(onDelete).toHaveBeenCalledWith(item.id);
  });

  it("does not save an edit with a past schedule", () => {
    const onEdit = vi.fn();
    renderList({ onEdit });

    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.change(screen.getByLabelText("Schedule"), {
      target: { value: "2020-01-01T10:00" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Schedule must be in the future.",
    );
    expect(onEdit).not.toHaveBeenCalled();
  });

  it("saves a future schedule when editing", () => {
    const onEdit = vi.fn();
    renderList({ onEdit });

    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.change(screen.getByLabelText("Schedule"), {
      target: { value: "2999-12-31T10:00" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    expect(onEdit).toHaveBeenCalledWith(item.id, {
      title: item.title,
      platform: item.platform,
      scheduledAt: "2999-12-31T10:00",
      caption: "",
      mediaUrl: "",
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      recurrence: "none",
    });
  });

  it("rejects malformed schedules while allowing an empty schedule", () => {
    expect(getScheduleValidationError("not-a-date")).toBe(
      "Enter a valid schedule.",
    );
    expect(getScheduleValidationError("")).toBeUndefined();
  });
});
