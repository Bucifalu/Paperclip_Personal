import type { TaskType } from "../constants.js";
import type { Issue, IssueAttachment, IssueComment, IssueLabel } from "./issue.js";

export type { TaskType };

export type Task = Issue;
export type TaskComment = IssueComment;
export type TaskAttachment = IssueAttachment;
export type TaskLabel = IssueLabel;
