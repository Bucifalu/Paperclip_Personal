import { TASK_TYPES } from "../constants.js";
import {
  createIssueSchema,
  updateIssueSchema,
  type CreateIssue,
  type UpdateIssue,
} from "./issue.js";

export const createTaskSchema = createIssueSchema;
export const updateTaskSchema = updateIssueSchema;

export type CreateTask = CreateIssue;
export type UpdateTask = UpdateIssue;
export { TASK_TYPES };
