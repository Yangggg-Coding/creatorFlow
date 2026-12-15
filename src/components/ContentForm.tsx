import { useState, type FormEvent } from "react";

import {
  PLATFORMS,
  type CreateContentInput,
  type platForm,
} from "../types/models";

interface ContentFormProps {
  onAdd: (input: CreateContentInput) => void;
}

export default function ContentForm({ onAdd }: ContentFormProps) {
  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState<platForm>(PLATFORMS[0]);
  const [scheduledAt, setScheduledAt] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    onAdd({
      title: trimmedTitle,
      platform,
      scheduledAt: scheduledAt || null,
    });

    setTitle("");
    setPlatform(PLATFORMS[0]);
    setScheduledAt("");
  }

  return (
    <form className="content-form" onSubmit={handleSubmit}>
      <h2>Add new content</h2>

      <label>
        Title
        <input
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="What are you creating?"
          required
        />
      </label>

      <label>
        Platform
        <select
          value={platform}
          onChange={(event) => setPlatform(event.target.value as platForm)}
        >
          {PLATFORMS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>

      <label>
        Schedule
        <input
          type="datetime-local"
          value={scheduledAt}
          onChange={(event) => setScheduledAt(event.target.value)}
        />
      </label>

      <button type="submit">Add content</button>
    </form>
  );
}
