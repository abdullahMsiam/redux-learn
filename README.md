# Todo App

A dark-mode task management dashboard built with **React**, **TypeScript**, **Tailwind CSS**, and **shadcn/ui** components.

## Features

- **Summary Metrics (`TaskStatBar`)**: Displays counts for `TOTAL`, `PENDING`, `IN PROGRESS`, `DONE`, `HIGH`, `MEDIUM`, and `LOW` tasks.
- **Search & Filtering (`TaskFilterBar`)**: Filter tasks by search query, status (`PENDING`, `IN_PROGRESS`, `DONE`), priority (`HIGH`, `MEDIUM`, `LOW`), and category (`WORK`, `PERSONAL`, `GENERAL`), or reset all filters with **Clear**.
- **Create & Manage Tasks (`NewTaskModal` & `todo.tsx`)**: Add tasks via a modal dialog, update task status inline, delete tasks, and handle empty/no-match states (`EmptyTaskState`).

## Folder Structure

```text
src/
├── types/
│   └── todo.ts                        # TypeScript interfaces and union types
├── component/
│   ├── ui/                            # shadcn/ui components (button, input, select, dialog, label)
│   └── todo/
│       ├── TodoHeader.tsx             # Page header and "+ New Task" trigger
│       ├── TaskStatBar.tsx            # Task summary statistics bar
│       ├── TaskFilterBar.tsx          # Search input, dropdown filters, and clear button
│       ├── EmptyTaskState.tsx         # Empty and filtered-empty state view
│       └── NewTaskModal.tsx           # Dialog modal for creating a new task
└── components/
    └── todo.tsx                       # Main todo dashboard component and state logic
```

## Getting Started

1. **Install dependencies**

   ```bash
   npm install lucide-react
   npx shadcn@latest add button input select dialog label
   ```

2. **Enable dark mode**

   Ensure your root layout or wrapper uses dark mode (`dark`) so the dark surface palette (`#09090b`, `#121214`, `#18181b`) and shadcn/ui dark tokens render as intended.

3. **Run the development server**

   ```bash
   npm run dev
   ```