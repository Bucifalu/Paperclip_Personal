import { pgTable, uuid, text, timestamp, boolean, jsonb, index } from "drizzle-orm/pg-core";
import { companies } from "./companies.js";
import { areas } from "./areas.js";
import { issues } from "./issues.js";
import type { RoutineRecurrence } from "@paperclipai/shared";

export const routines = pgTable(
  "routines",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id").notNull().references(() => companies.id),
    areaId: uuid("area_id").references(() => areas.id, { onDelete: "set null" }),
    taskId: uuid("task_id").references(() => issues.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    description: text("description"),
    recurrence: jsonb("recurrence").$type<RoutineRecurrence>().notNull(),
    enabled: boolean("enabled").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    workspaceEnabledIdx: index("routines_workspace_enabled_idx").on(table.workspaceId, table.enabled),
    workspaceAreaIdx: index("routines_workspace_area_idx").on(table.workspaceId, table.areaId),
  }),
);
