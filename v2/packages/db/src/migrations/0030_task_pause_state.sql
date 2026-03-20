ALTER TABLE "issues" ADD COLUMN "paused_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "issues" ADD COLUMN "paused_by_agent_id" uuid;--> statement-breakpoint
ALTER TABLE "issues" ADD COLUMN "paused_by_user_id" text;--> statement-breakpoint
ALTER TABLE "issues" ADD COLUMN "pause_reason" text;--> statement-breakpoint
ALTER TABLE "issues" ADD COLUMN "paused_previous_status" text;--> statement-breakpoint
ALTER TABLE "issues" ADD CONSTRAINT "issues_paused_by_agent_id_agents_id_fk" FOREIGN KEY ("paused_by_agent_id") REFERENCES "public"."agents"("id") ON DELETE no action ON UPDATE no action;
