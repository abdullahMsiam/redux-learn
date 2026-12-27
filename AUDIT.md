# Redux Learn — Code Audit-2
# Redux Learn — Code Audit-2
# Redux Learn — Code Audit-2

**Date:** 2026-12-26
**Scope:** `E:\my-project\redux-learn` (Vite + React 19 + TS 6 + RTK 2 + Tailwind 4 + shadcn/base-ui)
**Method:** `npm install`, `npm run build`, `npm run lint`, `npm audit`, plus a full read of `src/` (31 files) and cross-checking against `README.md`.

## Verdict

| Check | Result |
|---|---|
| `npm run build` | ❌ FAILS — `src/component/counter/Counter.tsx(8,60): TS2339: Property 'counter' does not exist on type '{ task: TInitialState; filters: initialState; }'` |
| `npm run lint` | ❌ FAILS — 1 error: `react-refresh/only-export-components` in `src/components/ui/button.tsx:57` |
| `vite build` (runtime) | ✅ Builds; app runs |
| `npm audit` | ⚠️ 5 vulnerabilities (1 critical, 4 moderate), all via `shadcn` → `ts-morph` → `minimatch`/`cross-spawn` |

The app runs, but the "Redux" part is half-built: **no component reads task state from the store**, so every task is held in `useState` and the Redux write in the modal is invisible. The build still fails only because `Counter.tsx` expects a `counter` slice that is not registered.

## Findings

| ID | Severity | Area | Issue |
|---|---|---|---|
| F1 | Critical | Build | `Counter.tsx` reads `state.counter`; `rootReducer` registers `task` + `filters` only. Build broken. |
| F2 | High | State | Two sources of truth: `TodoCom` owns tasks in `useState`, `NewTaskModal` dispatches to Redux *and* calls `onAddTask`. Redux state is write-only, never read. |
| F3 | High | Types | Task type has no `id`/`createdAt`; `status`/`priority` are `string`; payload is effectively `any`; filters claimed in `README` are not in the slice. |
| F4 | Medium | Constants | `TASK_STATUS`/`STATUS_LEVEL` use lowercase `pending`/`in-progress`/`done`; the UI uses uppercase `PENDING`/`IN_PROGRESS`/`DONE`. Modal renders the lowercase set. |
| F5 | Medium | Dead code | `filters.slice.ts` has empty reducers and one unused field; `tasks.schema.ts` and `tasks.selector.ts` are empty; `counterSlice`/`Counter` unused; `useAppSelector` unused; commented-out block in `App.tsx`. |
| F6 | Medium | Lint | `button.tsx` exports `buttonVariants` (non-component) → `react-refresh` error blocks `npm run lint`. |
| F7 | Medium | Config | `devTools` keys off `import.meta.env.VITE_NODE_ENV` (not a Vite variable; `.env` forces `"development"`), so devtools can be enabled in production. `.env` is committed. |
| F8 | Medium | Deps | `shadcn` CLI in `dependencies` (should be dev), pulling `ts-morph` and the 5 audit vulns; stray 0-byte tracked file `t`. |
| F9 | Low | Docs | `README.md` describes `store/todosSlice.ts` and filters-in-state; real code is `redux/features/tasks/*` + local state. Install step omits `@base-ui/react`, Tailwind v4/Vite plugin, fonts, `cn`. |
| F10 | Low | UX | Stat bar hides counts when 0 (blank cell instead of `0`); `crypto.randomUUID()` has no non-secure-context fallback; unused assets (`hero.png`, `react.svg`, `vite.svg`). No test script or CI. |

### Details

**F1 — Build broken (critical).** `rootReducer.ts` registers `task` and `filters`; `Counter.tsx:8` reads `state.counter.value`. `Counter` is not rendered (`App.tsx` has it commented out), so the error is latent but blocks every build. Fix by choosing one: drop `counterSlice.ts`/`Counter.tsx` (todo app has no counter), or register `counter: counterReducer` in `rootReducer.ts` and render `<Counter />`.

**F2 — Duplicated writes (high).** `TodoCom.tsx:33` keeps `tasks` in local state and all CRUD in `setTasks` handlers (`:86`, `:90`, `:96`). `NewTaskModal.tsx:60` dispatches `addTask(values)` and `:62` also calls `onAddTask`, which writes the same task to local state. Result: Redux store receives the task, UI shows a second copy in local state, and they can diverge (e.g. after an update/delete, the store is stale). Fix: single owner — move all CRUD into the slice, have `TodoCom` read via `useAppSelector` and dispatch only; delete the local `useState`/handlers.

**F3 — Weak slice typing (high).** `tasks.type.ts` names the array type `TInitialState` and the element type `initialState` (lowercase interface), and the element lacks `id`/`createdAt`, so a task stored by `addTask` is not a valid `Task`. `status`/`priority` are `string`, losing union safety; `addTask` has no `PayloadCreator` type, so `action.payload` is `any` and the mismatch compiles silently. `rootReducer` also exposes no filter slice state matching `TodoFilters`. Fix: define `Task` (re-export from `types/todo.ts`), a `TaskDraft` for input, generate `id`/`createdAt` in the reducer (or use `nanoid`), and type the action payload explicitly.

**F4 — Constant/UI mismatch (medium).** `tasks.constant.ts` defines lowercase statuses; `TodoCom.tsx` and `TaskFilterBar.tsx` use uppercase. The modal iterates `TASK_STATUS` to build `SelectItem` values, so its status options are lowercase while the list/filters expect uppercase — a task created there would not match any filter. Fix: one source of truth (const union or a `STATUS_LEVEL` keyed by the app's uppercase union), used by both modal and filters.

**F5 — Dead code (medium).** `filters.slice.ts` has `reducers: {}` and only `{ priority: string }`, never read. `tasks.schema.ts` and `tasks.selector.ts` are 0 bytes; `index.ts` exports only constants/types, while the `README` promises `selectFilteredTodos`/`selectTodoStats`. `counterSlice`, `Counter`, `useAppSelector` are unused. `App.tsx` carries a large commented-out block. Fix: implement selectors and filter reducers, or delete the files and drop the claims.

**F6 — Lint failure (medium).** `button.tsx:57` exports `buttonVariants` alongside the component, which `react-refresh/only-export-components` rejects. Fix: move `buttonVariants` into `button-variants.ts` and import it (or add an ESLint export allow-list; the file split is the shadcn-idiomatic fix).

**F7 — Build config (medium).** `store.ts:6` uses `import.meta.env.VITE_NODE_ENV`, which Vite does not define; it only works because `.env` happens to set it to `development`, and that value survives `vite build` → devtools possibly on in production. Use `devTools: import.meta.env.DEV` and remove `VITE_NODE_ENV` from `.env`. Committed `.env` should be replaced by `.env.example` and `.env` added to `.gitignore`.

**F8 — Dependencies/artifacts (medium).** `shadcn` is a CLI/build tool, not a runtime dependency — move to `devDependencies` (and consider a version without `ts-morph`) to clear the audit chain. The critical `cross-spawn` and 4 `minimatch` advisories are dev-only in that chain, but they still fail `npm audit`. Remove the 0-byte tracked file `t`.

**F9 — README drift (low).** The documented architecture (`store/todosSlice.ts`, filters in Redux, "centralized state management") does not match `src/redux/features/tasks/*` + `useState`, and the install commands omit actual dependencies. Update after the state fix (or the doc becomes wrong twice).

**F10 — Small stuff (low).** `TaskStatBar` hides the value when it is `0`; `crypto.randomUUID()` needs a secure context (fine on `localhost`, breaks on plain HTTP elsewhere); `src/assets/*` are unused; there is no test script — worth adding Vitest once the slice is the single owner (reducer + selector tests are cheap and would have caught F1/F3).

## Fix plan

**Phase 1 — Make it build (do first, 1–2 h).**
1. Decide `Counter` fate: remove `src/redux/counter/counterSlice.ts` + `src/component/counter/Counter.tsx` and the commented block in `App.tsx`, **or** register `counter` in `rootReducer.ts` and render it.
2. Fix `button.tsx` by extracting `buttonVariants` into its own module; re-run `npm run lint`.
3. Verify: `npm run build` and `npm run lint` both exit 0.

**Phase 2 — One source of truth for tasks (the real fix, half a day).**
1. Keep Redux as the owner: `TodoCom` reads `useAppSelector(selectFilteredTodos)` + stats selectors, dispatches `addTask`/`updateTaskStatus`/`deleteTask`; delete local `tasks`/`filters` state and handlers.
2. `addTask` generates `id` (`crypto.randomUUID()`) and `createdAt`, and types its payload as `TaskDraft`; status/priority stay the app's uppercase unions.
3. Align `TASK_STATUS`/`STATUS_LEVEL` with the uppercase unions (single definition), update the modal's status options.
4. Either implement the filter slice (search/status/priority/category actions + selectors) or remove it and keep filters local — do not keep an empty slice.
5. Implement `tasks.selector.ts` (`selectAllTasks`, `selectFilteredTasks`, `selectTaskStats`) and `tasks.schema.ts` (input validation) or delete both.

**Phase 3 — Hygiene (1 h).**
6. `devTools: import.meta.env.DEV`; remove `VITE_NODE_ENV`; untrack/`.gitignore` `.env`, add `.env.example`; delete `t`.
7. Move `shadcn` to `devDependencies`; re-run `npm audit`; if the critical advisory remains, bump `shadcn`/`ts-morph` or run `npm audit fix`.
8. Clean `App.tsx` comments and unused assets.

**Phase 4 — Docs/tests (2–4 h).**
9. Rewrite `README.md` to the final structure (actual paths, real install command including `@base-ui/react`, Tailwind v4 plugin, fonts), and state that state lives in Redux.
10. Add Vitest: reducer add/update/delete, selector filtering/stats, and a build+lint CI step.

**Acceptance criteria:** `npm run build` ✅, `npm run lint` ✅, adding/editing/deleting a task keeps Redux state and UI in sync (no duplicate/orphan entries), filters use the same status vocabulary as the task list, `npm audit` clean or residuals explained, no dead slice/file referenced in `README`.

**Known limitation (not a bug):** tasks are in memory only — a page refresh loses them. If that matters, add `localStorage` persistence in the slice or a middleware; decide before Phase 2 so the state shape stays stable.