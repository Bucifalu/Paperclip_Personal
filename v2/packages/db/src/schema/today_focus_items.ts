import {
  pgTable,
  uuid,
  text,
  timestamp,
  date,
  integer,
  index,
} from "drizzle-orm/pg-core";
import { companies } from "./companies.js";
import { areas } from "./areas.js";
import { issues } from "./issues.js";

export const todayFocusItems = pgTable(
  "today_focus_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id").notNull().references(() => companies.id),
    date: date("date").notNull(),
    title: text("title").notNull(),
    notes: text("notes"),
    areaId: uuid("area_id").references(() => areas.id, { onDelete: "set null" }),
    taskId: uuid("task_id").references(() => issues.id, { onDelete: "set null" }),
    position: integer("position").notNull().default(0),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    workspaceDateIdx: index("today_focus_items_workspace_date_idx").on(table.workspaceId, table.date),
    workspaceTaskIdx: index("today_focus_items_workspace_task_idx").on(table.workspaceId, table.taskId),
  }),
);
