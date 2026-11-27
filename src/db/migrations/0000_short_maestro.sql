CREATE TABLE "pastes" (
	"id" text PRIMARY KEY NOT NULL,
	"content" text NOT NULL,
	"ttl_seconds" integer,
	"max_views" integer,
	"remaining_views" integer,
	"expires_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pastes_content_non_blank" CHECK (char_length(btrim("pastes"."content")) > 0),
	CONSTRAINT "pastes_ttl_positive" CHECK ("pastes"."ttl_seconds" IS NULL OR "pastes"."ttl_seconds" >= 1),
	CONSTRAINT "pastes_max_views_positive" CHECK ("pastes"."max_views" IS NULL OR "pastes"."max_views" >= 1),
	CONSTRAINT "pastes_remaining_views_non_negative" CHECK ("pastes"."remaining_views" IS NULL OR "pastes"."remaining_views" >= 0)
);
--> statement-breakpoint
CREATE INDEX "idx_pastes_expires_at" ON "pastes" USING btree ("expires_at") WHERE "pastes"."expires_at" IS NOT NULL;