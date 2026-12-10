import test from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { migrate } from '../local-db.mjs';

test('migração reaplicável, entrega atômica, correção e reenvio', async () => {
  const db = new PGlite();
  try {
    await migrate(db);
    await migrate(db);
    await db.exec('SET search_path TO teacherdesk, public');
    async function insert(sql, params = []) {
      return (await db.query(sql + ' RETURNING id', params)).rows[0].id;
    }
    const quiz = await insert("INSERT INTO quiz(teacher_id,title) VALUES (gen_random_uuid(),'Demo')");
    const question = await insert("INSERT INTO question(quiz_id,position,prompt) VALUES ($1,1,'Quanto é 2+2?')", [quiz]);
    const right = await insert("INSERT INTO choice(question_id,position,label) VALUES ($1,1,'4')", [question]);
    const wrong = await insert("INSERT INTO choice(question_id,position,label) VALUES ($1,2,'5')", [question]);
    await db.query('INSERT INTO answer_key VALUES ($1,$2)', [question, right]);
    const session = await insert('INSERT INTO session(quiz_id) VALUES ($1)', [quiz]);
    const participant = () => insert("INSERT INTO attempt(session_id,quiz_id,alias) VALUES ($1,$2,'Aluno demo')", [session,quiz]);
    const attempt = await participant();
    const submit = (id, payload) => db.query('SELECT submit_attempt($1,$2::jsonb)', [id,JSON.stringify(payload)]);
    await assert.rejects(submit(attempt, {}), /todas as perguntas/);
    await assert.rejects(submit(attempt, {[question]:quiz}), /foreign key/i);
    assert.equal((await db.query('SELECT * FROM answer')).rows.length,0);
    await submit(attempt, {[question]:right});
    await submit(attempt, {[question]:right});
    await assert.rejects(submit(attempt, {[question]:wrong}), /já entregue/);
    const second = await participant();
    await submit(second, {[question]:wrong});
    const third = await participant();
    await db.query('UPDATE session SET closed_at = now() WHERE id=$1',[session]);
    await assert.rejects(submit(third, {[question]:right}), /encerrada/);
    assert.deepEqual((await db.query('SELECT correct::int FROM results ORDER BY correct')).rows,[{correct:0},{correct:1}]);
  } finally { await db.close(); }
});
