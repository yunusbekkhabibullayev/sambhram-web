import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "leaders_career" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"period" varchar NOT NULL
  );
  
  CREATE TABLE "leaders_career_locales" (
  	"text" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "leaders_responsibilities" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "leaders_responsibilities_locales" (
  	"text" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "about_values_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "about_values_list_locales" (
  	"title" varchar NOT NULL,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  ALTER TABLE "leaders" ADD COLUMN "slug" varchar;
  ALTER TABLE "leaders_locales" ADD COLUMN "degree" varchar;
  ALTER TABLE "leaders_locales" ADD COLUMN "bio" varchar;
  ALTER TABLE "about" ADD COLUMN "mission_image_id" integer;
  ALTER TABLE "leaders_career" ADD CONSTRAINT "leaders_career_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."leaders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "leaders_career_locales" ADD CONSTRAINT "leaders_career_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."leaders_career"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "leaders_responsibilities" ADD CONSTRAINT "leaders_responsibilities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."leaders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "leaders_responsibilities_locales" ADD CONSTRAINT "leaders_responsibilities_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."leaders_responsibilities"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_values_list" ADD CONSTRAINT "about_values_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_values_list_locales" ADD CONSTRAINT "about_values_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_values_list"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "leaders_career_order_idx" ON "leaders_career" USING btree ("_order");
  CREATE INDEX "leaders_career_parent_id_idx" ON "leaders_career" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "leaders_career_locales_locale_parent_id_unique" ON "leaders_career_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "leaders_career_locales_parent_id_idx" ON "leaders_career_locales" USING btree ("_parent_id");
  CREATE INDEX "leaders_responsibilities_order_idx" ON "leaders_responsibilities" USING btree ("_order");
  CREATE INDEX "leaders_responsibilities_parent_id_idx" ON "leaders_responsibilities" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "leaders_responsibilities_locales_locale_parent_id_unique" ON "leaders_responsibilities_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "leaders_responsibilities_locales_parent_id_idx" ON "leaders_responsibilities_locales" USING btree ("_parent_id");
  CREATE INDEX "about_values_list_order_idx" ON "about_values_list" USING btree ("_order");
  CREATE INDEX "about_values_list_parent_id_idx" ON "about_values_list" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "about_values_list_locales_locale_parent_id_unique" ON "about_values_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "about_values_list_locales_parent_id_idx" ON "about_values_list_locales" USING btree ("_parent_id");
  ALTER TABLE "about" ADD CONSTRAINT "about_mission_image_id_media_id_fk" FOREIGN KEY ("mission_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "leaders_slug_idx" ON "leaders" USING btree ("slug");
  CREATE INDEX "about_mission_image_idx" ON "about" USING btree ("mission_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "leaders_career" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "leaders_career_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "leaders_responsibilities" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "leaders_responsibilities_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_values_list" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_values_list_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "leaders_career" CASCADE;
  DROP TABLE "leaders_career_locales" CASCADE;
  DROP TABLE "leaders_responsibilities" CASCADE;
  DROP TABLE "leaders_responsibilities_locales" CASCADE;
  DROP TABLE "about_values_list" CASCADE;
  DROP TABLE "about_values_list_locales" CASCADE;
  ALTER TABLE "about" DROP CONSTRAINT "about_mission_image_id_media_id_fk";
  
  DROP INDEX "leaders_slug_idx";
  DROP INDEX "about_mission_image_idx";
  ALTER TABLE "leaders" DROP COLUMN "slug";
  ALTER TABLE "leaders_locales" DROP COLUMN "degree";
  ALTER TABLE "leaders_locales" DROP COLUMN "bio";
  ALTER TABLE "about" DROP COLUMN "mission_image_id";`)
}
