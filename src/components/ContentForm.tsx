import { useState, type FormEvent } from "react";

import {
  PLATFORMS,
  type CreateContentInput,
  type Platform,
} from "../types/models";

interface ContentFormProps {
  onAdd: (input: CreateContentInput) => void;
}

export default function ContentForm({ onAdd }: ContentFormProps) {
  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState<Platform>(PLATFORMS[0]);
  const [scheduledAt, setScheduledAt] = useState("");
  const [errors, setErrors] = useState<{
    title?: string;
    platform?: string;
    scheduledAt?: string;
  }>({});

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

    if (scheduledAt) {
      const scheduledDate = new Date(scheduledAt);

      if (Number.isNaN(scheduledDate.getTime())) {
        nextErrors.scheduledAt = "Enter a valid schedule.";
      } else if (scheduledDate.getTime() <= Date.now()) {
        nextErrors.scheduledAt = "Schedule must be in the future.";
      }
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onAdd({
      title: trimmedTitle,
      platform,
      scheduledAt: scheduledAt || null,
    });

    setTitle("");
    setPlatform(PLATFORMS[0]);
    setScheduledAt("");
    setErrors({});
  }

  return (
    <form
      className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      onSubmit={handleSubmit}
      noValidate
    >
      <h2 className="text-xl font-semibold">Add new content</h2>

      <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
        Title
        <input
          className={`min-h-11 w-full rounded-lg border bg-white px-3 py-2 font-normal text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 ${
            errors.title
              ? "border-red-500 bg-red-50"
              : "border-slate-300"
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

      <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
        Platform
        <select
          className={`min-h-11 w-full rounded-lg border bg-white px-3 py-2 font-normal text-slate-900 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-200 ${
            errors.platform
              ? "border-red-500 bg-red-50"
              : "border-slate-300"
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

      <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
        Schedule
        <input
          className={`min-h-11 w-full rounded-lg border bg-white px-3 py-2 font-normal text-slate-900 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-200 ${
            errors.scheduledAt
              ? "border-red-500 bg-red-50"
              : "border-slate-300"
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

      <button
        className="min-h-11 rounded-lg bg-violet-700 px-4 py-2 font-semibold text-white transition hover:bg-violet-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700"
        type="submit"
      >
        Add content
      </button>
    </form>
  );
}
