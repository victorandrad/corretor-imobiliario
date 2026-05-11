import 'dotenv/config';
import { readdir, readFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from './db.js';

const __dirname    = path.dirname(fileURLToPath(import.meta.url));
const MIGRATIONS   = path.join(__dirname, 'migrations');

export async function runMigrations() {
  const client = await pool.connect();
  try {
    // Tabela de controle (idempotente)
    await client.query(`
      CREATE TABLE IF NOT EXISTS migrations (
        id         SERIAL      PRIMARY KEY,
        name       TEXT        NOT NULL UNIQUE,
        applied_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    const files = (await readdir(MIGRATIONS))
      .filter(f => f.endsWith('.sql'))
      .sort();

    const { rows } = await client.query('SELECT name FROM migrations');
    const applied  = new Set(rows.map(r => r.name));

    let ran = 0;
    for (const file of files) {
      if (applied.has(file)) continue;

      const sql = await readFile(path.join(MIGRATIONS, file), 'utf-8');

      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query('INSERT INTO migrations (name) VALUES ($1)', [file]);
        await client.query('COMMIT');
        console.log(`  applied: ${file}`);
        ran++;
      } catch (err) {
        await client.query('ROLLBACK');
        throw new Error(`Migration "${file}" falhou: ${err.message}`);
      }
    }

    console.log(ran === 0 ? 'DB up-to-date.' : `${ran} migration(s) aplicada(s).`);
  } finally {
    client.release();
  }
}

// Permite rodar direto: node migrate.js
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runMigrations()
    .then(() => process.exit(0))
    .catch(err => { console.error(err.message); process.exit(1); });
}
