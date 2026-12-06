import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "international_programs" ADD COLUMN "image_id" integer;
  ALTER TABLE "international_programs" ADD CONSTRAINT "international_programs_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "international_programs_image_idx" ON "international_programs" USING btree ("image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "international_programs" DROP CONSTRAINT "international_programs_image_id_media_id_fk";
  
  DROP INDEX "international_programs_image_idx";
  ALTER TABLE "international_programs" DROP COLUMN "image_id";`)
}
