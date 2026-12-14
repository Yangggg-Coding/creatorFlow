
# CreatorFlow

CreatorFlow is a React and TypeScript application built with Vite.

## Project structure

```text
creatorflow/
├── public/                  # Static files served as-is
├── src/
│   ├── assets/              # Images, fonts, and bundled media
│   ├── components/
│   │   ├── common/          # Reusable generic UI
│   │   ├── layout/          # App shell and page layouts
│   │   └── ui/              # Buttons, inputs, dialogs, and primitives
│   ├── features/            # Feature modules (routes, components, logic)
│   ├── hooks/               # Shared React hooks
│   ├── lib/                 # Framework-independent helpers
│   ├── services/            # API and external-service clients
│   ├── types/               # Shared TypeScript types
│   ├── App.tsx              # Root application component
│   ├── index.css            # Global styles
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

## Quality checks

```powershell
npm run lint
npm run build
```
