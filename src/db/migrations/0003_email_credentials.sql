CREATE TYPE "public"."account_access_purpose" AS ENUM('resident_invite', 'admin_invite', 'password_reset', 'bootstrap_admin');--> statement-breakpoint
CREATE TABLE "account_access_links" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"purpose" "account_access_purpose" NOT NULL,
	"email" text NOT NULL,
	"token_hash" text NOT NULL,
	"issuer_id" text,
	"target_user_id" text,
	"requested_permissions" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"issued_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone DEFAULT now() + interval '24 hours' NOT NULL,
	"used_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	CONSTRAINT "account_access_links_token_hash_unique" UNIQUE("token_hash"),
	CONSTRAINT "account_access_link_target" CHECK (("account_access_links"."purpose" = 'password_reset') = ("account_access_links"."target_user_id" is not null)),
	CONSTRAINT "account_access_link_issuer" CHECK (("account_access_links"."purpose" = 'bootstrap_admin') = ("account_access_links"."issuer_id" is null))
);
--> statement-breakpoint
ALTER TABLE "users" DROP CONSTRAINT "users_phone_number_unique";--> statement-breakpoint
ALTER TABLE "account_access_links" ADD CONSTRAINT "account_access_links_issuer_id_users_id_fk" FOREIGN KEY ("issuer_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "account_access_links" ADD CONSTRAINT "account_access_links_target_user_id_users_id_fk" FOREIGN KEY ("target_user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "account_access_links_email_purpose_index" ON "account_access_links" USING btree ("email","purpose");--> statement-breakpoint
CREATE INDEX "account_access_links_issuer_id_index" ON "account_access_links" USING btree ("issuer_id");--> statement-breakpoint
CREATE UNIQUE INDEX "user_permissions_primary_admin" ON "user_permissions" USING btree ("permission") WHERE "user_permissions"."permission" = 'admins.manage';--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "phone_number_verified";--> statement-breakpoint
ALTER TABLE "user_permissions" ADD CONSTRAINT "primary_admin_global_scope" CHECK ("user_permissions"."permission" <> 'admins.manage' or
    ("user_permissions"."street" is null and "user_permissions"."building" is null));
--> statement-breakpoint
DELETE FROM "verifications"
WHERE "identifier" LIKE 'phone-number-otp-%' OR "identifier" LIKE 'phone-number-reset-%';
--> statement-breakpoint
DELETE FROM "sessions" AS existing
WHERE NOT EXISTS (
  SELECT 1 FROM "accounts" AS credential
  WHERE credential."user_id" = existing."user_id"
    AND credential."provider_id" = 'credential'
    AND credential."password" IS NOT NULL
);
