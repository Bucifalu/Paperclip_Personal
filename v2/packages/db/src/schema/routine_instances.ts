import {
  pgTable,
  uuid,
  text,
  timestamp,
  date,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { companies } from "./companies.js";
import { areas } from "./areas.js";
import { issues } from "./issues.js";
import { routines } from "./routines.js";

export const routineInstances = pgTable(
  "routine_instances",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    routineId: uuid("routine_id")
      .notNull()
      .references(() => routines.id, { onDelete: "cascade" }),
    workspaceId: uuid("workspace_id").notNull().references(() => companies.id),
    areaId: uuid("area_id").references(() => areas.id, { onDelete: "set null" }),
    taskId: uuid("task_id").references(() => issues.id, { onDelete: "set null" }),
    date: date("date").notNull(),
    status: text("status").notNull().default("pending"),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    routineDateUniqueIdx: uniqueIndex("routine_instances_routine_date_idx").on(table.routineId, table.date),
    workspaceDateIdx: index("routine_instances_workspace_date_idx").on(table.workspaceId, table.date),
  }),
);
