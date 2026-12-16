
# CreatorFlow

CreatorFlow is a React and TypeScript application built with Vite.

## Project structure

```text
creatorflow/
├── public/                  # Static files served as-is
├── src/
│   ├── assets/              # Images, fonts, and bundled media
│   ├── components/
│   │   ├── layout/          # AppLayout, AppSidebar, AppHeader
│   │   └── ui/              # Button, Card, dialogs, and primitives
│   ├── features/
│   │   ├── dashboard/       # Dashboard metrics and overview
│   │   ├── posts/           # Post editor and content management
│   │   ├── calendar/        # Publishing schedule
│   │   ├── analytics/       # Performance reports
│   │   ├── audience/        # Audience and subscriber data
│   │   └── settings/        # Account and app settings
│   ├── hooks/               # useLocalStorage and shared hooks
│   ├── lib/                 # formatters and framework-independent helpers
│   ├── services/            # API client and external-service clients
│   ├── types/               # Domain models and shared types
│   ├── App.tsx              # Root application component
│   ├── index.css            # Tailwind CSS entry point
│   └── main.tsx             # React entry point
├── vite.config.ts           # Vite configuration
├── tsconfig*.json           # TypeScript configuration
└── eslint.config.js         # ESLint configuration
```

## Development

```powershell
npm install
npm run dev
```

The UI uses Tailwind CSS v4 through the Vite plugin.

## Quality checks

```powershell
npm run lint
npm test
npm run build
```
