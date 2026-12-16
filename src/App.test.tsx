import { fireEvent, render, screen } from "@testing-library/react";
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
