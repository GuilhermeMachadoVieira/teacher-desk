import test from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {prepare} from '../supabase-db.mjs';
import {supabaseIdentity} from '../supabase-auth.mjs';

test('migração remota pode ser repetida e detecta divergências',async()=>{
 const db=new PGlite();
 try {
  await assert.rejects(prepare(db),/pendentes/);
  await prepare(db,true);await prepare(db,true);await prepare(db);
  await db.query("UPDATE teacherdesk.migration_history SET checksum='divergente'");
  await assert.rejects(prepare(db,true),/divergente/);
 }finally{await db.close();}
});
test('rota privada sem cookie Supabase exige autenticação',async()=>{
 const identity=supabaseIdentity({headers:{}},{},'http://127.0.0.1:3000',{NEXT_PUBLIC_SUPABASE_URL:'https://example.supabase.co',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'test-key'});
 assert.equal(await identity.session(),null);
});
