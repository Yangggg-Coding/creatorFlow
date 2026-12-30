import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import App from "./App";
import type { ContentItem } from "./types/models";

const STORAGE_KEY = "creatorflow:contents:v1";
const testContents: ContentItem[] = [
  {
    id: "test-idea",
    title: "Test idea post",
    platform: "TikTok",
    status: "Idea",
    scheduledAt: null,
    createdAt: "2026-12-14T08:00:00.000Z",
  },
  {
    id: "test-draft",
    title: "Test draft post",
    platform: "YouTube",
    status: "Draft",
    scheduledAt: null,
    createdAt: "2026-12-14T09:00:00.000Z",
  },
  {
    id: "test-scheduled",
    title: "Test scheduled post",
    platform: "Instagram",
    status: "Scheduled",
    scheduledAt: "2026-12-20T12:00:00.000Z",
    createdAt: "2026-12-14T10:00:00.000Z",
  },
];

function seedContents(items: ContentItem[] = testContents): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe("App", () => {
  it("starts with an empty library when no saved content exists", async () => {
    render(<App />);

    expect(
      await screen.findByRole("heading", { name: "Your library is empty" }),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("offers a recovery action when search has no matches", async () => {
    seedContents();
    render(<App />);
    expect(await screen.findByText("3 items found")).toBeInTheDocument();

    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "missing" },
    });

    expect(
      await screen.findByRole("heading", { name: "No matching content" }),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Clear search and filters" }),
    );
    expect(screen.getByRole("searchbox")).toHaveValue("");
    expect(await screen.findByText("3 items found")).toBeInTheDocument();
  });

  it("creates content and persists it to local storage", async () => {
    render(<App />);
    await screen.findByRole("heading", { name: "Your library is empty" });

    fireEvent.change(screen.getByRole("textbox", { name: "Title" }), {
      target: { value: "A new creator update" },
    });
    fireEvent.change(screen.getByRole("combobox", { name: "Platform" }), {
      target: { value: "YouTube" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add content" }));

    expect(
      await screen.findByRole("heading", { name: "A new creator update" }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(window.localStorage.getItem(STORAGE_KEY)).toContain(
        "A new creator update",
      );
    });
  });

  it("saves timezone, recurrence, caption, and media metadata", async () => {
    render(<App />);
    await screen.findByRole("heading", { name: "Your library is empty" });

    fireEvent.change(screen.getByRole("textbox", { name: "Title" }), {
      target: { value: "Recurring campaign" },
    });
    fireEvent.change(screen.getByLabelText("Schedule"), {
      target: { value: "2999-12-31T10:00" },
    });
    fireEvent.change(screen.getByLabelText("Recurrence"), {
      target: { value: "weekly" },
    });
    fireEvent.change(screen.getByLabelText("Caption"), {
      target: { value: "A new episode" },
    });
    fireEvent.change(screen.getByLabelText("Media URL"), {
      target: { value: "https://example.com/video.mp4" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add content" }));

    await waitFor(() => {
      const saved = window.localStorage.getItem(STORAGE_KEY) ?? "";
      expect(saved).toContain('"recurrence":"weekly"');
      expect(saved).toContain('"caption":"A new episode"');
      expect(saved).toContain('"mediaUrl":"https://example.com/video.mp4"');
      expect(saved).toContain(
        `"timezone":"${Intl.DateTimeFormat().resolvedOptions().timeZone}"`,
      );
    });
  });

  it("filters content by status", async () => {
    seedContents();
    render(<App />);
    await screen.findByText("3 items found");

    fireEvent.change(
      screen.getByRole("combobox", { name: "Filter content by status" }),
      { target: { value: "Draft" } },
    );

    expect(
      await screen.findByRole("heading", {
        name: "Test draft post",
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Test scheduled post" }),
    ).not.toBeInTheDocument();
  });

  it("shows scheduled posts in the calendar and supports month navigation", async () => {
    const scheduledToday: ContentItem = {
      ...testContents[2],
      scheduledAt: new Date(
        new Date().getFullYear(),
        new Date().getMonth(),
        15,
        12,
      ).toISOString(),
    };
    seedContents([scheduledToday]);
    render(<App />);

    fireEvent.click(await screen.findByRole("button", { name: "Calendar view" }));

    const currentMonth = new Date().toLocaleDateString(undefined, {
      month: "long",
      year: "numeric",
    });
    expect(
      screen.getByRole("heading", { name: currentMonth }),
    ).toBeInTheDocument();
    expect(screen.getByText("Test scheduled post")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(
      screen.getByRole("heading", {
        name: new Date(
          new Date().getFullYear(),
          new Date().getMonth() + 1,
          1,
        ).toLocaleDateString(undefined, { month: "long", year: "numeric" }),
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Test scheduled post")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByText("Test scheduled post")).toBeInTheDocument();
  });

  it("updates a post's status and title", async () => {
    seedContents();
    render(<App />);
    await screen.findByText("3 items found");

    fireEvent.change(
      screen.getByRole("combobox", {
        name: "Status for Test idea post",
      }),
      { target: { value: "Published" } },
    );
    expect(
      screen.getByRole("combobox", {
        name: "Status for Test idea post",
      }),
    ).toHaveValue("Published");

    const heading = screen.getByRole("heading", {
      name: "Test idea post",
    });
    const card = heading.closest("article");
    if (!card) throw new Error("Content card not found");

    fireEvent.click(within(card).getByRole("button", { name: "Edit" }));
    fireEvent.change(within(card).getByRole("textbox", { name: "Title" }), {
      target: { value: "Learning React: an update" },
    });
    fireEvent.click(within(card).getByRole("button", { name: "Save changes" }));

    expect(
      await screen.findByRole("heading", {
        name: "Learning React: an update",
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", {
        name: "Test idea post",
      }),
    ).not.toBeInTheDocument();
    await waitFor(() => {
      const savedContent = window.localStorage.getItem(STORAGE_KEY) ?? "";
      expect(savedContent).toContain('"title":"Learning React: an update"');
      expect(savedContent).toContain('"status":"Published"');
    });
  });

  it("deletes a post after confirmation and persists the removal", async () => {
    seedContents();
    render(<App />);
    await screen.findByText("3 items found");

    const heading = screen.getByRole("heading", {
      name: "Test idea post",
    });
    const card = heading.closest("article");
    if (!card) throw new Error("Content card not found");

    fireEvent.click(within(card).getByRole("button", { name: "Delete" }));
    fireEvent.click(within(card).getByRole("button", { name: "Delete item" }));

    expect(
      await screen.queryByRole("heading", {
        name: "Test idea post",
      }),
    ).not.toBeInTheDocument();
    await waitFor(() => {
      expect(window.localStorage.getItem(STORAGE_KEY)).not.toContain(
        "Test idea post",
      );
    });
  });

  it("restores saved content on a fresh app mount", async () => {
    const savedItem = {
      id: "saved-1",
      title: "Recovered from storage",
      platform: "Instagram",
      status: "Draft",
      scheduledAt: null,
      createdAt: "2026-12-14T08:00:00.000Z",
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([savedItem]));

    const firstMount = render(<App />);
    expect(
      await screen.findByRole("heading", { name: "Recovered from storage" }),
    ).toBeInTheDocument();
    firstMount.unmount();

    render(<App />);
    expect(
      await screen.findByRole("heading", { name: "Recovered from storage" }),
    ).toBeInTheDocument();
  });

  it("surfaces a browser storage read failure without adding content", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("storage unavailable");
    });
    render(<App />);

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent("Unable to access saved content");
    expect(
      await screen.findByRole("heading", { name: "Your library is empty" }),
    ).toBeInTheDocument();
  });

  it("recovers from invalid saved JSON to an empty library", async () => {
    window.localStorage.setItem(STORAGE_KEY, "{invalid");
    render(<App />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Saved content is invalid",
    );
    expect(
      await screen.findByRole("heading", { name: "Your library is empty" }),
    ).toBeInTheDocument();
  });

  it.each([
    ["scheduledAt", "2026-02-31T12:00"],
    ["createdAt", "2026-02-31T12:00:00.000Z"],
  ] as const)(
    "rejects saved content with an invalid %s date",
    async (dateField, invalidDate) => {
      const savedItem: ContentItem = {
        ...testContents[0],
        [dateField]: invalidDate,
      };
      seedContents([savedItem]);
      render(<App />);

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Saved content has an unsupported format",
      );
      expect(
        await screen.findByRole("heading", { name: "Your library is empty" }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole("heading", { name: testContents[0].title }),
      ).not.toBeInTheDocument();
    },
  );
});
