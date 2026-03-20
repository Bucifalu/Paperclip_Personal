import { pgTable, uuid, text, timestamp, index, integer } from "drizzle-orm/pg-core";
import { companies } from "./companies.js";
import { conversations } from "./conversations.js";
import { conversationMessages } from "./conversation_messages.js";

export const conversationSummaries = pgTable(
  "conversation_summaries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    workspaceId: uuid("workspace_id").notNull().references(() => companies.id),
    latestMessageId: uuid("latest_message_id").references(() => conversationMessages.id, { onDelete: "set null" }),
    summary: text("summary").notNull(),
    messageCount: integer("message_count").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({
    conversationCreatedIdx: index("conversation_summaries_conversation_created_idx").on(
      table.conversationId,
      table.createdAt,
    ),
  }),
);
