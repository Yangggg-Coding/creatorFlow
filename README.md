# CreatorFlow

CreatorFlow is a responsive, local-first workspace for planning social media
content. It is built with React, TypeScript, Vite, and Tailwind CSS.

## Features

- Create, edit, and delete content ideas for TikTok, Instagram, YouTube, and
  Facebook.
- Track each item as Idea, Draft, Scheduled, or Published.
- Add an optional publication date and time; past dates are rejected.
- Search by title or platform, filter by status, and sort by creation date,
  title, or schedule.
- View counts for total items and each workflow status.
- Save content in browser local storage and restore it when the app is reopened.
- Use the mobile-friendly layout, including touch-sized controls and clear
  loading, empty, validation, and storage-error states.

Scheduling is for planning only: CreatorFlow does not publish posts or connect
to social media accounts. Content is stored in the current browser profile;
clearing that browser's site data removes it. If saved data cannot be read, the
app displays a warning and loads the starter content instead.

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
and empty states, local-storage persistence/recovery, and storage errors.
