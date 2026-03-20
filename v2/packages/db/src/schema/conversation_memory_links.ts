import { pgTable, uuid, text, timestamp, index } from "drizzle-orm/pg-core";
import { companies } from "./companies.js";
import { conversationMessages } from "./conversation_messages.js";
import { conversations } from "./conversations.js";
import { issues } from "./issues.js";

export const conversationMemoryLinks = pgTable(
  "conversation_memory_links",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    messageId: uuid("message_id")
      .notNull()
      .references(() => conversationMessages.id, { onDelete: "cascade" }),
    workspaceId: uuid("workspace_id").notNull().references(() => companies.id),
    linkType: text("link_type").notNull().default("memory"),
    taskId: uuid("task_id").references(() => issues.id, { onDelete: "set null" }),
    memoryItemId: text("memory_item_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    conversationCreatedIdx: index("conversation_memory_links_conversation_created_idx").on(
      table.conversationId,
      table.createdAt,
    ),
    messageIdx: index("conversation_memory_links_message_idx").on(table.messageId),
  }),
);
