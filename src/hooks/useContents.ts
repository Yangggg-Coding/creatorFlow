import { useState } from "react";

import type {
  ContentItem,
  ContentStatus,
  CreateContentInput,
} from "../types/models";

import { loadContents, saveContents } from "./useLocalStorage";

function createId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `content-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function useContents() {
  const [items, setItems] = useState<ContentItem[]>(() => loadContents());

  const [storageError, setStorageError] = useState<string | null>(null);

  function addContent(input: CreateContentInput): void {
    const newContent: ContentItem = {
      id: createId(),
      title: input.title,
      platform: input.platform,
      status: "Idea",
      scheduledAt: input.scheduledAt,
      createdAt: new Date().toISOString(),
    };

    const nextItems = [newContent, ...items];
    setItems(nextItems);
    setStorageError(
      saveContents(nextItems)
        ? null
        : "Unable to save changes. Check your browser storage.",
    );
  }

  function updateStatus(id: string, status: ContentStatus): void {
    const nextItems = items.map((item) =>
      item.id === id ? { ...item, status } : item,
    );
    setItems(nextItems);
    setStorageError(
      saveContents(nextItems)
        ? null
        : "Unable to save changes. Check your browser storage.",
    );
  }

  function deleteContent(id: string): void {
    const nextItems = items.filter((item) => item.id !== id);
    setItems(nextItems);
    setStorageError(
      saveContents(nextItems)
        ? null
        : "Unable to save changes. Check your browser storage.",
    );
  }

  return {
    items,
    addContent,
    updateStatus,
    deleteContent,
    storageError,
  };
}
