#!/bin/sh
# Bazaning va yuklangan fayllarning zaxira nusxasi.
# Serverda cron orqali kuniga bir marta ishga tushiring, masalan:
#   0 3 * * * cd /opt/sambhram-web && ./scripts/backup.sh >> backups/backup.log 2>&1
set -eu
cd "$(dirname "$0")/.."
DIR=${BACKUP_DIR:-./backups}
KEEP_DAYS=${KEEP_DAYS:-14}
STAMP=$(date +%Y%m%d-%H%M%S)
COMPOSE="docker compose -f docker-compose.prod.yml --env-file .env.production"
mkdir -p "$DIR"

# 1) PostgreSQL
$COMPOSE exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > "$DIR/db-$STAMP.dump"

# 2) Yuklangan media fayllar
$COMPOSE exec -T app tar -C /app -czf - media > "$DIR/media-$STAMP.tar.gz"

# 3) Eski nusxalarni o'chirish
find "$DIR" -name 'db-*.dump' -mtime +"$KEEP_DAYS" -delete
find "$DIR" -name 'media-*.tar.gz' -mtime +"$KEEP_DAYS" -delete

echo "$(date) zaxira tayyor: $DIR/db-$STAMP.dump"
# Tiklash: $COMPOSE exec -T db sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean' < backups/db-....dump
