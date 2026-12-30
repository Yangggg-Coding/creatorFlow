import { useState, type FormEvent } from "react";

import {
  PLATFORMS,
  RECURRENCES,
  type CreateContentInput,
  type Platform,
} from "../types/models";
import { getScheduleValidationError } from "../lib/scheduleValidation";

interface ContentFormProps {
  onAdd: (input: CreateContentInput) => void;
}

export default function ContentForm({ onAdd }: ContentFormProps) {
  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState<Platform>(PLATFORMS[0]);
  const [scheduledAt, setScheduledAt] = useState("");
  const [caption, setCaption] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [recurrence, setRecurrence] =
    useState<CreateContentInput["recurrence"]>("none");
  const [errors, setErrors] = useState<{
    title?: string;
    platform?: string;
    scheduledAt?: string;
    mediaUrl?: string;
  }>({});
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    const trimmedTitle = title.trim();
    const nextErrors: typeof errors = {};

    if (!trimmedTitle) {
      nextErrors.title = "Enter a title.";
    } else if (trimmedTitle.length > 100) {
      nextErrors.title = "Title must be 100 characters or fewer.";
    }

    if (!PLATFORMS.some((option) => option === platform)) {
      nextErrors.platform = "Select a valid platform.";
    }

    const scheduleError = getScheduleValidationError(scheduledAt);
    if (scheduleError) nextErrors.scheduledAt = scheduleError;
    if (mediaUrl.trim()) {
      try {
        const url = new URL(mediaUrl.trim());
        if (url.protocol !== "https:" && url.protocol !== "http:") {
          nextErrors.mediaUrl = "Use an HTTP or HTTPS media URL.";
        }
      } catch {
        nextErrors.mediaUrl = "Enter a valid media URL.";
      }
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onAdd({
      title: trimmedTitle,
      platform,
      scheduledAt: scheduledAt || null,
      caption: caption.trim(),
      mediaUrl: mediaUrl.trim(),
      timezone,
      recurrence: scheduledAt ? recurrence : "none",
    });

    setTitle("");
    setPlatform(PLATFORMS[0]);
    setScheduledAt("");
    setCaption("");
    setMediaUrl("");
    setRecurrence("none");
    setErrors({});
  }

  return (
    <form
      className="grid gap-4 rounded-xl border border-[#dce4df] bg-white p-5"
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="mb-1 border-b border-[#e7ece9] pb-4">
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-800">
          Create
        </p>
        <h2 className="text-base font-semibold">Plan a post</h2>
        <p className="mt-1 text-sm leading-5 text-[#718078]">
          Add an idea to your publishing calendar.
        </p>
      </div>

      <label className="grid gap-1.5 text-sm font-medium text-[#44544c]">
        Title
        <input
          className={`min-h-11 w-full rounded-md border bg-[#fbfcfb] px-3 py-2 font-normal text-base text-[#182722] outline-none transition placeholder:text-[#89968f] focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100 sm:text-sm ${
            errors.title
              ? "border-red-500 bg-red-50"
              : "border-[#d5ded9]"
          }`}
          type="text"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setErrors((current) => ({ ...current, title: undefined }));
          }}
          placeholder="What are you creating?"
          maxLength={100}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? "title-error" : undefined}
        />
        {errors.title && (
          <span
            className="text-sm font-medium text-red-700"
            id="title-error"
            role="alert"
          >
            {errors.title}
          </span>
        )}
      </label>

      <label className="grid gap-1.5 text-sm font-medium text-[#44544c]">
        Platform
        <select
          className={`min-h-11 w-full rounded-md border bg-[#fbfcfb] px-3 py-2 font-normal text-base text-[#182722] outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100 sm:text-sm ${
            errors.platform
              ? "border-red-500 bg-red-50"
              : "border-[#d5ded9]"
          }`}
          value={platform}
          onChange={(event) => {
            setPlatform(event.target.value as Platform);
            setErrors((current) => ({ ...current, platform: undefined }));
          }}
          aria-invalid={Boolean(errors.platform)}
          aria-describedby={errors.platform ? "platform-error" : undefined}
        >
          {PLATFORMS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {errors.platform && (
          <span
            className="text-sm font-medium text-red-700"
            id="platform-error"
            role="alert"
          >
            {errors.platform}
          </span>
        )}
      </label>

      <label className="grid gap-1.5 text-sm font-medium text-[#44544c]">
        Schedule
        <input
          className={`min-h-11 w-full rounded-md border bg-[#fbfcfb] px-3 py-2 font-normal text-base text-[#182722] outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100 sm:text-sm ${
            errors.scheduledAt
              ? "border-red-500 bg-red-50"
              : "border-[#d5ded9]"
          }`}
          type="datetime-local"
          value={scheduledAt}
          onChange={(event) => {
            setScheduledAt(event.target.value);
            setErrors((current) => ({
              ...current,
              scheduledAt: undefined,
            }));
          }}
          aria-invalid={Boolean(errors.scheduledAt)}
          aria-describedby={
            errors.scheduledAt ? "schedule-error" : undefined
          }
        />
        {errors.scheduledAt && (
          <span
            className="text-sm font-medium text-red-700"
            id="schedule-error"
            role="alert"
          >
            {errors.scheduledAt}
          </span>
        )}
      </label>

      <p className="-mt-2 text-xs text-[#718078]">
        Times use {timezone}.
      </p>

      <label className="grid gap-1.5 text-sm font-medium text-[#44544c]">
        Recurrence
        <select
          className="min-h-11 w-full rounded-md border border-[#d5ded9] bg-white px-3 py-2 font-normal text-base text-[#182722] sm:text-sm"
          value={recurrence}
          onChange={(event) =>
            setRecurrence(
              event.target.value as CreateContentInput["recurrence"],
            )
          }
          disabled={!scheduledAt}
        >
          {RECURRENCES.map((option) => (
            <option key={option} value={option}>
              {option === "none"
                ? "Does not repeat"
                : `Repeats ${option}`}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1.5 text-sm font-medium text-[#44544c]">
        Caption
        <textarea
          className="min-h-20 w-full rounded-md border border-[#d5ded9] bg-[#fbfcfb] px-3 py-2 font-normal text-base text-[#182722] outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100 sm:text-sm"
          value={caption}
          onChange={(event) => setCaption(event.target.value)}
          maxLength={2200}
          placeholder="Optional post caption"
        />
      </label>

      <label className="grid gap-1.5 text-sm font-medium text-[#44544c]">
        Media URL
        <input
          className={`min-h-11 w-full rounded-md border bg-[#fbfcfb] px-3 py-2 font-normal text-base text-[#182722] outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100 sm:text-sm ${
            errors.mediaUrl ? "border-red-500 bg-red-50" : "border-[#d5ded9]"
          }`}
          type="url"
          value={mediaUrl}
          onChange={(event) => {
            setMediaUrl(event.target.value);
            setErrors((current) => ({ ...current, mediaUrl: undefined }));
          }}
          placeholder="https://…"
          aria-invalid={Boolean(errors.mediaUrl)}
          aria-describedby={errors.mediaUrl ? "media-url-error" : undefined}
        />
        {errors.mediaUrl && (
          <span className="text-sm font-medium text-red-700" id="media-url-error" role="alert">
            {errors.mediaUrl}
          </span>
        )}
      </label>

      <button
        className="mt-1 min-h-11 rounded-md bg-[#183d32] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#245344] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        type="submit"
      >
        Add content
      </button>
    </form>
  );
}
