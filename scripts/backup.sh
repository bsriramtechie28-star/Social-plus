#!/bin/bash
set -e

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="${BACKUP_DIR:-./backups}"
DB_NAME="${DATABASE_NAME:-fastapi}"
DB_HOST="${DATABASE_HOSTNAME:-localhost}"
DB_USER="${DATABASE_USERNAME:-postgres}"

mkdir -p "$BACKUP_DIR"

echo "Creating backup of $DB_NAME..."
pg_dump -h "$DB_HOST" -U "$DB_USER" "$DB_NAME" | gzip > "$BACKUP_DIR/backup_${TIMESTAMP}.sql.gz"

echo "Backup created: $BACKUP_DIR/backup_${TIMESTAMP}.sql.gz"

# Keep only last 30 backups
ls -t "$BACKUP_DIR"/backup_*.sql.gz 2>/dev/null | tail -n +31 | xargs rm -f 2>/dev/null || true

echo "Backup complete."
