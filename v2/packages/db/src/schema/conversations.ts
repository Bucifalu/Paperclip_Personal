import { pgTable, uuid, text, timestamp, index, boolean } from "drizzle-orm/pg-core";
import { agents } from "./agents.js";
import { areas } from "./areas.js";
import { companies } from "./companies.js";
import { issues } from "./issues.js";
import { projects } from "./projects.js";

export const conversations = pgTable(
  "conversations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id").notNull().references(() => companies.id),
    agentId: uuid("agent_id").notNull().references(() => agents.id),
    areaId: uuid("area_id").references(() => areas.id),
    projectId: uuid("project_id").references(() => projects.id),
    taskId: uuid("task_id").references(() => issues.id),
    title: text("title").notNull().default("New chat"),
    isPinned: boolean("is_pinned").notNull().default(false),
    isArchived: boolean("is_archived").notNull().default(false),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    workspaceUpdatedIdx: index("conversations_workspace_updated_idx").on(table.workspaceId, table.updatedAt),
    workspacePinnedIdx: index("conversations_workspace_pinned_idx").on(table.workspaceId, table.isPinned),
    agentIdx: index("conversations_agent_idx").on(table.agentId),
  }),
);
