# Redux Todo App

A dark-mode task management dashboard built with **React**, **TypeScript**, **Redux Toolkit**, **Tailwind CSS**, and **shadcn/ui** components.

## Features

- **Centralized State Management (`Redux Toolkit`)**: Manages tasks, active filters, and derived statistics via a typed Redux store (`todosSlice`), selectors, and custom typed hooks (`useAppDispatch`, `useAppSelector`).
- **Summary Metrics (`TaskStatBar`)**: Real-time derived counts for `TOTAL`, `PENDING`, `IN PROGRESS`, `DONE`, `HIGH`, `MEDIUM`, and `LOW` tasks.
- **Search & Filtering (`TaskFilterBar`)**: Filter tasks by search query, status (`PENDING`, `IN_PROGRESS`, `DONE`), priority (`HIGH`, `MEDIUM`, `LOW`), and category (`WORK`, `PERSONAL`, `GENERAL`), or reset all filters with **Clear**.
- **Create & Manage Tasks (`NewTaskModal` & `todo.tsx`)**: Dispatch actions to add tasks via a modal dialog, update task status inline, delete tasks, and handle empty or no-match states (`EmptyTaskState`).

## Folder Structure

```text
src/
├── types/
│   └── todo.ts                        # TypeScript interfaces and union types
├── store/
│   ├── store.ts                       # Redux Toolkit store configuration & RootState/AppDispatch types
│   ├── hooks.ts                       # Typed useAppDispatch & useAppSelector hooks
│   └── todosSlice.ts                  # Todo slice (reducers, actions, and memoized selectors)
├── component/
│   ├── ui/                            # shadcn/ui components (button, input, select, dialog, label)
│   └── todo/
│       ├── TodoHeader.tsx             # Page header and "+ New Task" trigger
│       ├── TaskStatBar.tsx            # Task summary statistics bar
│       ├── TaskFilterBar.tsx          # Search input, dropdown filters, and clear button
│       ├── EmptyTaskState.tsx         # Empty and filtered-empty state view
│       └── NewTaskModal.tsx           # Dialog modal for creating a new task
└── components/
    └── todo.tsx                       # Main Redux-connected todo dashboard component
```

## Redux Architecture

- **`todosSlice.ts`**:
  - **State**: Holds `items: Task[]` and `filters: TodoFilters`.
  - **Actions**: `addTask`, `updateTaskStatus`, `deleteTask`, `setSearch`, `setStatusFilter`, `setPriorityFilter`, `setCategoryFilter`, and `clearFilters`.
  - **Selectors**: `selectAllTodos`, `selectTodoFilters`, `selectTodoStats`, and `selectFilteredTodos`.
- **Provider Setup**: Wrap your root application (`App.tsx` or `main.tsx`) with `<Provider store={store}>` from `react-redux`.

## Getting Started

1. **Install dependencies**

   ```bash
   npm install @reduxjs/toolkit react-redux lucide-react
   npx shadcn@latest add button input select dialog label
   ```

2. **Enable dark mode**

   Ensure your root layout or wrapper uses dark mode (`dark`) so the dark surface palette (`#09090b`, `#121214`, `#18181b`) and shadcn/ui dark tokens render as intended.

3. **Run the development server**

   ```bash
   
   npm run dev
   npm run dev
   ```
