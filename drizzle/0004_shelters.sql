CREATE TYPE "public"."shelter_availability" AS ENUM('always', 'scheduled', 'on_demand');--> statement-breakpoint
CREATE TABLE "shelters" (
	"id" varchar(32) PRIMARY KEY NOT NULL,
	"location" geometry(Point, 4326) NOT NULL,
	"address" text,
	"commune" varchar(255),
	"county" varchar(255),
	"voivodeship" varchar(255),
	"availability" "shelter_availability" NOT NULL,
	"synced_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "shelters_location_idx" ON "shelters" USING gist ("location");--> statement-breakpoint
CREATE INDEX "defibrillators_location_idx" ON "defibrillators" USING gist ("location");