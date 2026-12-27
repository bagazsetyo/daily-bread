// Drops the database, then runs every migration and the seeder again. n8n data is not touched.
import { spawnSync } from 'node:child_process';

if (!process.argv.includes('--yes')) {
  console.error('Semua pesanan, produk tambahan, dan riwayat impor akan DIHAPUS.');
  console.error('Jika yakin, jalankan: npm run db:fresh -- --yes');
  process.exit(1);
}

const script = `
set -e
export MYSQL_PWD="$MYSQL_PASSWORD"
mysql -u"$MYSQL_USER" -e "DROP DATABASE IF EXISTS \\\`$MYSQL_DATABASE\\\`; CREATE DATABASE \\\`$MYSQL_DATABASE\\\`"
for file in /docker-entrypoint-initdb.d/*.sql; do
  echo "$(basename "$file")"
  mysql -u"$MYSQL_USER" "$MYSQL_DATABASE" < "$file"
done
`;
const { status, error } = spawnSync('docker', ['compose', 'exec', '-T', 'db', 'sh'], { input: script, stdio: ['pipe', 'inherit', 'inherit'] });
if (error) console.error(error.message);
if (status !== 0) process.exit(status ?? 1);
console.log('Database selesai dibuat ulang.');
