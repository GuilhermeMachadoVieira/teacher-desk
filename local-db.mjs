import { PGlite } from '@electric-sql/pglite';
import { readdir, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { pathToFileURL, fileURLToPath } from 'node:url';

export async function migrate(db) {
  const dir = new URL('./supabase/migrations/', import.meta.url);
  await db.exec('CREATE TABLE IF NOT EXISTS teacherdesk_local_migrations (name text PRIMARY KEY, checksum text NOT NULL)');
  for (const name of (await readdir(dir)).filter(n => n.endsWith('.sql')).sort()) {
    const sql = await readFile(new URL(name, dir), 'utf8');
    const checksum = createHash('sha256').update(sql).digest('hex');
    await db.transaction(async tx => {
      const { rows } = await tx.query('SELECT checksum FROM teacherdesk_local_migrations WHERE name = $1', [name]);
      if (rows.length) {
        if (rows[0].checksum !== checksum) throw Error('Migração aplicada foi alterada: ' + name);
        return;
      }
      await tx.exec(sql);
      await tx.query('INSERT INTO teacherdesk_local_migrations VALUES ($1, $2)', [name, checksum]);
    });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const db = new PGlite(fileURLToPath(new URL('./.local-db', import.meta.url)));
  try {
    await migrate(db);
    console.log('Banco local atualizado.');
  } finally {
    await db.close();
  }
}
