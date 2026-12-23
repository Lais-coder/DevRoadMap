/**
 * Salva uma cópia do banco de produção em backups/ (fora do Git).
 * Precisa do Docker aberto e de BACKUP_DATABASE_URL no .env.backup da raiz.
 *
 * Uso: npm run db:backup
 */
import { spawn } from 'node:child_process';
import {
  createWriteStream,
  mkdirSync,
  renameSync,
  rmSync,
  statSync,
} from 'node:fs';
import { pipeline } from 'node:stream/promises';

const url = process.env.BACKUP_DATABASE_URL?.trim();
if (!url) {
  console.error(
    'Defina BACKUP_DATABASE_URL no arquivo .env.backup da raiz (veja docs/deploy.md).',
  );
  process.exit(1);
}

mkdirSync('backups', { recursive: true });
const stamp = new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-');
const file = `backups/meufoco-${stamp}.dump`;
const partial = `${file}.parcial`;

// O endereço vai por variável de ambiente, para a senha não aparecer no comando.
const dump = spawn(
  'docker',
  [
    'run',
    '--rm',
    '-e',
    'BACKUP_DATABASE_URL',
    'postgres:17-alpine',
    'sh',
    '-c',
    'pg_dump --format=custom --no-owner --no-acl "$BACKUP_DATABASE_URL"',
  ],
  {
    env: { ...process.env, BACKUP_DATABASE_URL: url },
    stdio: ['ignore', 'pipe', 'inherit'],
  },
);
const exit = new Promise((resolve) => {
  dump.on('error', () => resolve(-1));
  dump.on('close', resolve);
});

await pipeline(dump.stdout, createWriteStream(partial));
if ((await exit) !== 0 || statSync(partial).size === 0) {
  rmSync(partial);
  console.error(
    'A cópia falhou. Confira se o Docker está aberto e o endereço do banco.',
  );
  process.exit(1);
}
renameSync(partial, file);
console.log(
  `Cópia salva em ${file} (${Math.ceil(statSync(file).size / 1024)} KB).`,
);
