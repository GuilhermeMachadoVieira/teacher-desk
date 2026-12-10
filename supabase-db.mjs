import pg from 'pg';
import {readFileSync} from 'node:fs';
import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';

export function connectDatabase(env=process.env) {
  if(!env.DATABASE_URL) throw Error('Configure DATABASE_URL com a conexão PostgreSQL do projeto.');
  const url=new URL(env.DATABASE_URL);
  if(!['postgres:','postgresql:'].includes(url.protocol) || url.search || url.hash)
    throw Error('Use a URI PostgreSQL sem parâmetros; o cliente configura TLS.');
  const pool=new pg.Pool({connectionString:url.href,ssl:{rejectUnauthorized:true,ca:readFileSync(new URL('./supabase/prod-ca-2021.crt',import.meta.url),'utf8')},max:5,connectionTimeoutMillis:10000});
  return {
    query:(sql,params)=>pool.query(sql,params),
    async transaction(work){
      const client=await pool.connect();
      try {
        await client.query('BEGIN');
        const result=await work({query:client.query.bind(client),exec:sql=>client.query(sql)});
        await client.query('COMMIT');
        return result;
      } catch(error){await client.query('ROLLBACK');throw error;}
      finally{client.release();}
    },
    close:()=>pool.end()
  };
}

export async function prepare(db,apply=false){
  const dir=new URL('./supabase/migrations/',import.meta.url);
  const files=(await readdir(dir)).filter(f=>f.endsWith('.sql')).sort();
  await db.transaction(async tx=>{
    if(apply)await tx.query("SELECT pg_advisory_xact_lock(hashtext('teacherdesk-migrations'))");
    const state=(await tx.query("SELECT to_regnamespace('teacherdesk') AS schema,to_regclass('teacherdesk.migration_history') AS history")).rows[0];
    if(state.schema && !state.history)throw Error('Já existe um esquema teacherdesk sem histórico reconhecido. Revise antes de prosseguir.');
    const applied=state.history?(await tx.query('SELECT name,checksum FROM teacherdesk.migration_history')).rows:[];
    if(applied.some(row=>!files.includes(row.name)))throw Error('O banco contém migrações desconhecidas.');
    for(const name of files){
      const sql=await readFile(new URL(name,dir),'utf8');
      const checksum=createHash('sha256').update(sql).digest('hex');
      const found=applied.find(row=>row.name===name);
      if(found){if(found.checksum!==checksum)throw Error('Migração divergente: '+name); continue;}
      if(!apply)throw Error('Há migrações pendentes. Execute npm run db:supabase.');
      await tx.exec(sql);
      if(!state.history && name===files[0])await tx.query('CREATE TABLE teacherdesk.migration_history(name text PRIMARY KEY,checksum text NOT NULL)');
      await tx.query('INSERT INTO teacherdesk.migration_history VALUES ($1,$2)',[name,checksum]);
    }
  });
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const db=connectDatabase();
  try{await prepare(db,true);console.log('Migrações do TeacherDesk aplicadas e verificadas.');}
  catch(error){console.error(error.code || error.message);process.exitCode=1;}
  finally{await db.close();}
}
