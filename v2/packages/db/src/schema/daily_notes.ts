import { pgTable, uuid, text, timestamp, date, uniqueIndex, index } from "drizzle-orm/pg-core";
import { companies } from "./companies.js";

export const dailyNotes = pgTable(
  "daily_notes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id").notNull().references(() => companies.id),
    date: date("date").notNull(),
    body: text("body").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    workspaceDateUniqueIdx: uniqueIndex("daily_notes_workspace_date_idx").on(table.workspaceId, table.date),
    workspaceUpdatedIdx: index("daily_notes_workspace_updated_idx").on(table.workspaceId, table.updatedAt),
  }),
);
