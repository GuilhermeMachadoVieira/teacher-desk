#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
umask 077
read -rsp 'Senha do PostgreSQL no Supabase: ' TD_DATABASE_PASSWORD
printf '\n'
export TD_DATABASE_PASSWORD
node --input-type=module <<'JS'
import {readFile,writeFile,rename} from 'node:fs/promises';
import {connectDatabase,prepare} from './supabase-db.mjs';
const url=new URL('postgresql://postgres.kehstcxlembavhbytkno@aws-0-ca-central-1.pooler.supabase.com:5432/postgres');
url.password=encodeURIComponent(process.env.TD_DATABASE_PASSWORD);
const db=connectDatabase({DATABASE_URL:url.href});
try {
  const config=await readFile('.env.supabase','utf8');
  await prepare(db,true);
  await prepare(db);
  const result=await db.query('SELECT count(*)::int AS total FROM teacherdesk.migration_history');
  const updated=config.split('\n').filter(line=>!line.startsWith('DATABASE_URL=')).join('\n').trimEnd()+'\nDATABASE_URL='+url.href+'\n';
  const tmp='.env.supabase.'+process.pid;
  await writeFile(tmp,updated,{mode:0o600,flag:'wx'});
  await rename(tmp,'.env.supabase');
  console.log('Conexão configurada. Migrações verificadas:',result.rows[0].total);
} catch(error){console.error('Falha:',error.code || error.message);process.exitCode=1;}
finally{await db.close();}
JS
