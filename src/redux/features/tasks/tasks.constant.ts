import type { TTaskStatus } from "./tasks.type";

export const TASK_STATUS : TTaskStatus[] = ["pending", "in-progress", "done"];

export const STATUS_LEVEL: Record<TTaskStatus, string> = {
  pending: "Pending",
  "in-progress": "In Progress",
  done: "Done",
};
