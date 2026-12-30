# CreatorFlow

CreatorFlow is a responsive, local-first workspace for planning social media
content. It is built with React, TypeScript, Vite, and Tailwind CSS.

## Features

- Create, edit, and delete content ideas for TikTok, Instagram, YouTube, and
  Facebook.
- Track each item as Idea, Draft, Scheduled, or Published.
- Add an optional publication date and time; past dates are rejected.
- Set a timezone-aware daily, weekly, or monthly recurrence.
- Add a caption and optional HTTP(S) media link to each post.
- Opt in to browser reminders for upcoming and missed schedules. Reminders run
  while CreatorFlow is open and browser notifications are permitted.
- Search by title or platform, filter by status, and sort by creation date,
  title, or schedule.
- View counts for total items and each workflow status.
- Save content in browser local storage and restore it when the app is reopened.
- Use the mobile-friendly layout, including touch-sized controls and clear
  loading, empty, validation, and storage-error states.

CreatorFlow is a single-person, local-only workspace: it does not require an
account or database. Content is stored in the current browser profile; clearing
that browser's site data removes it, and another browser/device will not sync.
If saved data is invalid or unavailable, the app displays a warning and opens
an empty library rather than substituting example content.

Scheduling remains a planning feature. The app does not connect to social
accounts or publish posts. Browser reminders require the app to be open; this
is not a background delivery guarantee. Missed schedules are highlighted so
they can be reviewed and rescheduled. Email reminders and unattended scheduled
publishing require a server-side worker and are not enabled in the local-only
setup.

## Getting started

```powershell
npm install
npm run dev
```

## Quality checks

```powershell
npm test
npm run lint
npm run build
```

The test suite uses Vitest and React Testing Library to cover content creation,
search/filter behavior, status and title updates, confirmed deletion, loading
and empty states, local-storage persistence/recovery, and storage errors. Each
test seeds its own explicit data where needed; the application does not load
sample records automatically.
