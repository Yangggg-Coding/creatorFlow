import { useRef, useState } from "react";

import type {
  ContentItem,
  ContentStatus,
  CreateContentInput,
} from "../types/models";

import { isContentStatus, isPlatform } from "../types/models";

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
  const itemsRef = useRef(items);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  function commitItems(update: (current: ContentItem[]) => ContentItem[]) {
    const nextItems = update(itemsRef.current);
    itemsRef.current = nextItems;
    setItems(nextItems);
    setStorageError(
      saveContents(nextItems)
        ? null
        : "Unable to save changes. Check your browser storage.",
    );
  }

  function addContent(input: CreateContentInput): void {
    if (typeof input.title !== "string" || !input.title.trim()) {
      setValidationError("Enter a title before adding content.");
      return;
    }

    if (!isPlatform(input.platform)) {
      setValidationError("Select a valid platform before adding content.");
      return;
    }

    const newContent: ContentItem = {
      id: createId(),
      title: input.title.trim(),
      platform: input.platform,
      status: "Idea",
      scheduledAt: input.scheduledAt,
      createdAt: new Date().toISOString(),
    };

    setValidationError(null);
    commitItems((current) => [newContent, ...current]);
  }

  function updateStatus(id: string, status: ContentStatus): void {
    if (!isContentStatus(status)) {
      setValidationError("Choose a valid status.");
      return;
    }

    setValidationError(null);
    commitItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, status } : item,
      ),
    );
  }

  function deleteContent(id: string): void {
    commitItems((current) => current.filter((item) => item.id !== id));
  }

  return {
    items,
    addContent,
    updateStatus,
    deleteContent,
    storageError,
    validationError,
  };
}
