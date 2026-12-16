import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import App from "./App";

const STORAGE_KEY = "creatorflow:contents:v1";

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe("App", () => {
  it("shows a first-item prompt when the library is empty", async () => {
    window.localStorage.setItem(STORAGE_KEY, "[]");
    render(<App />);

    expect(
      await screen.findByRole("heading", { name: "Your library is empty" }),
    ).toBeInTheDocument();
  });

  it("offers a recovery action when search has no matches", async () => {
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
    await screen.findByText("3 items found");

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

  it("filters content by status", async () => {
    render(<App />);
    await screen.findByText("3 items found");

    fireEvent.change(
      screen.getByRole("combobox", { name: "Filter content by status" }),
      { target: { value: "Draft" } },
    );

    expect(
      await screen.findByRole("heading", {
        name: "My developer workspace setup",
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Weekly coding progress" }),
    ).not.toBeInTheDocument();
  });

  it("updates a post's status and title", async () => {
    render(<App />);
    await screen.findByText("3 items found");

    fireEvent.change(
      screen.getByRole("combobox", {
        name: "Status for How I started learning React",
      }),
      { target: { value: "Published" } },
    );
    expect(
      screen.getByRole("combobox", {
        name: "Status for How I started learning React",
      }),
    ).toHaveValue("Published");

    const heading = screen.getByRole("heading", {
      name: "How I started learning React",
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
        name: "How I started learning React",
      }),
    ).not.toBeInTheDocument();
    await waitFor(() => {
      const savedContent = window.localStorage.getItem(STORAGE_KEY) ?? "";
      expect(savedContent).toContain('"title":"Learning React: an update"');
      expect(savedContent).toContain('"status":"Published"');
    });
  });

  it("deletes a post after confirmation and persists the removal", async () => {
    render(<App />);
    await screen.findByText("3 items found");

    const heading = screen.getByRole("heading", {
      name: "How I started learning React",
    });
    const card = heading.closest("article");
    if (!card) throw new Error("Content card not found");

    fireEvent.click(within(card).getByRole("button", { name: "Delete" }));
    fireEvent.click(within(card).getByRole("button", { name: "Delete item" }));

    expect(
      await screen.queryByRole("heading", {
        name: "How I started learning React",
      }),
    ).not.toBeInTheDocument();
    await waitFor(() => {
      expect(window.localStorage.getItem(STORAGE_KEY)).not.toContain(
        "How I started learning React",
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

  it("surfaces a browser storage read failure with a useful alert", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("storage unavailable");
    });
    render(<App />);

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent("Unable to load saved content");
    expect(
      await screen.findByText("How I started learning React"),
    ).toBeInTheDocument();
  });
});
