import { useEffect, useRef, useState } from "react";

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
  const [items, setItems] = useState<ContentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const shouldPersistRef = useRef(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void Promise.resolve()
      .then(loadContents)
      .then((result) => {
        if (cancelled) return;

        setItems(result.contents);
        setStorageError(result.error);
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!shouldPersistRef.current) return;

    shouldPersistRef.current = false;
    setStorageError(
      saveContents(items)
        ? null
        : "Unable to save changes. Check your browser storage.",
    );
  }, [items]);

  function commitItems(update: (current: ContentItem[]) => ContentItem[]) {
    shouldPersistRef.current = true;
    setItems((current) => update(current));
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
      caption: input.caption?.trim() ?? "",
      mediaUrl: input.mediaUrl?.trim() ?? "",
      timezone:
        input.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
      recurrence: input.scheduledAt ? input.recurrence ?? "none" : "none",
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

  function updateContent(id: string, input: CreateContentInput): void {
    if (typeof input.title !== "string" || !input.title.trim()) {
      setValidationError("Enter a title before saving changes.");
      return;
    }

    if (!isPlatform(input.platform)) {
      setValidationError("Select a valid platform before saving changes.");
      return;
    }

    setValidationError(null);
    commitItems((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              title: input.title.trim(),
              platform: input.platform,
              scheduledAt: input.scheduledAt,
              caption: input.caption?.trim() ?? "",
              mediaUrl: input.mediaUrl?.trim() ?? "",
              timezone:
                input.timezone ??
                item.timezone ??
                Intl.DateTimeFormat().resolvedOptions().timeZone,
              recurrence: input.scheduledAt
                ? input.recurrence ?? "none"
                : "none",
            }
          : item,
      ),
    );
  }

  function deleteContent(id: string): void {
    setValidationError(null);
    commitItems((current) => current.filter((item) => item.id !== id));
  }

  return {
    items,
    isLoading,
    addContent,
    updateContent,
    updateStatus,
    deleteContent,
    storageError,
    validationError,
  };
}
