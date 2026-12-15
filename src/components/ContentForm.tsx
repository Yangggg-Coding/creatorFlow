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
    <form className="content-form" onSubmit={handleSubmit} noValidate>
      <h2>Add new content</h2>

      <label>
        Title
        <input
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
          <span className="form-error" id="title-error" role="alert">
            {errors.title}
          </span>
        )}
      </label>

      <label>
        Platform
        <select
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
          <span className="form-error" id="platform-error" role="alert">
            {errors.platform}
          </span>
        )}
      </label>

      <label>
        Schedule
        <input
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
          <span className="form-error" id="schedule-error" role="alert">
            {errors.scheduledAt}
          </span>
        )}
      </label>

      <button type="submit">Add content</button>
    </form>
  );
}
