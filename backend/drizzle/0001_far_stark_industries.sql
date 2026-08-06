ALTER TABLE "user" ADD COLUMN "username" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "is_verified" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "block" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "lot" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "house_no" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "street" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "barangay" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "city" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "state_or_province" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "zip_code" text;--> statement-breakpoint
ALTER TABLE "user" ADD CONSTRAINT "user_username_unique" UNIQUE("username");