import QRCode from 'qrcode';
import {randomBytes,createHash} from 'node:crypto';
import {modules,rows,form,input,select,list,hidden,esc,value,fail} from './desk.mjs';
import {groups} from './classes.mjs';
import {versions} from './quizzes.mjs';
export const token=()=>randomBytes(32).toString('hex');
export const digest=s=>createHash('sha256').update(s).digest('hex');
export function cookie(req,name){return (req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(name+'='))?.slice(name.length+1)||'';}
export function setCookie(res,name,secret,path){res.setHeader('Set-Cookie',name+'='+secret+'; Path='+path+'; HttpOnly; SameSite=Strict; Max-Age=86400');}
export async function share(origin,path,id){const url=origin+path+'/'+id;return '<a href="'+esc(url)+'">Link de participação</a>'+await QRCode.toString(url,{type:'svg',width:155});}
modules.set('/mesa/sessoes',{title:'Sessões e resultados',async run({db,user,data,post,path,origin}){
 if(post){
 if(data.has('encerrar')){
 const changed=await rows(db,'UPDATE teacherdesk.session s SET closed_at=coalesce(closed_at,now()) FROM teacherdesk.quiz q WHERE s.quiz_id=q.id AND q.teacher_id=$1 AND s.id=$2 RETURNING s.id',[user,data.get('encerrar')]);
 if(!changed.length)fail('Sessão indisponível');
 }else{
 const changed=await rows(db,'INSERT INTO teacherdesk.session(quiz_id,group_id) SELECT q.id,g.id FROM teacherdesk.quiz q, teacherdesk.class_group g JOIN teacherdesk.subject d ON d.id=g.subject_id WHERE q.teacher_id=$1 AND d.teacher_id=$1 AND q.id=$2 AND g.id=$3 RETURNING id',[user,data.get('quiz'),data.get('turma')]);
 if(!changed.length)fail('Selecione um quiz e uma turma seus');
 }return {redirect:path};
 }
 const quizzes=await versions(db,user),classes=await groups(db,user);
 let html=quizzes.length&&classes.length?form(select('Versão do quiz','quiz',quizzes.map(q=>({...q,name:q.name+' · '+q.id.slice(0,8)})))+select('Turma','turma',classes),'Abrir sessão'):'<p>Cadastre uma turma e publique um quiz para abrir a sessão.</p>';
 const sessions=await rows(db,'SELECT s.*,q.title,g.name FROM teacherdesk.session s JOIN teacherdesk.quiz q ON q.id=s.quiz_id LEFT JOIN teacherdesk.class_group g ON g.id=s.group_id WHERE q.teacher_id=$1 ORDER BY opened_at DESC',[user]);
 for(const s of sessions){
 const results=await rows(db,'SELECT alias,correct,answered FROM teacherdesk.results WHERE session_id=$1 AND teacher_id=$2',[s.id,user]);
 const errors=await rows(db,'SELECT p.prompt,count(*) FILTER(WHERE a.choice_id<>k.choice_id) AS erros FROM teacherdesk.question p JOIN teacherdesk.answer_key k ON k.question_id=p.id LEFT JOIN (SELECT r.* FROM teacherdesk.answer r JOIN teacherdesk.attempt t ON t.id=r.attempt_id WHERE t.session_id=$1 AND t.submitted_at IS NOT NULL) a ON a.question_id=p.id WHERE p.quiz_id=$2 GROUP BY p.id ORDER BY erros DESC,p.position',[s.id,s.quiz_id]);
 html+='<section><h2>'+esc(s.title)+' · '+esc(s.name)+'</h2>'+(s.closed_at?'Encerrada':await share(origin,'/participar/quiz',s.id)+form(hidden('encerrar',s.id),'Encerrar sessão'))+'<p>Entregas: '+results.length+'</p>'+list(results.map(r=>esc(r.alias)+' · '+r.correct+'/'+r.answered))+list(errors.map(r=>esc(r.prompt)+' · erros: '+r.erros))+'</section>';
 }return html;
}});
modules.set('/participar/quiz',{title:'Responder quiz',async run({db,path,data,post,req,res}){
 const id=path.split('/')[3], name='td_quiz_'+id;
 const [s]=await rows(db,'SELECT s.*,q.title FROM teacherdesk.session s JOIN teacherdesk.quiz q ON q.id=s.quiz_id WHERE s.id=$1',[id]);
 if(!s)fail('Sessão indisponível');
 const [a]=await rows(db,'SELECT id,submitted_at FROM teacherdesk.attempt WHERE session_id=$1 AND credential=$2',[id,digest(cookie(req,name))]);
 if(a && post && !data.has('apelido')){await db.query('SELECT teacherdesk.submit_attempt($1,$2::jsonb)',[a.id,JSON.stringify(Object.fromEntries(data))]).catch(e=>{if(['P0001','22P02','23503'].includes(e.code))fail('Confira suas respostas e se a sessão está aberta.');throw e;});return {redirect:path};}
 if(a?.submitted_at)return '<p>Respostas entregues.</p>';
 if(s.closed_at)return '<p>Sessão encerrada.</p>';
 if(!a && post){
 const key=token();
 const added=await rows(db,'INSERT INTO teacherdesk.attempt(session_id,quiz_id,alias,credential) SELECT id,quiz_id,$2,$3 FROM teacherdesk.session WHERE id=$1 AND closed_at IS NULL FOR SHARE RETURNING id',[id,value(data,'apelido',80),digest(key)]);
 if(!added.length)fail('Sessão encerrada');
 setCookie(res,name,key,path);return {redirect:path};
 }
 if(!a)return form(input('Como quer ser identificado?','apelido'),'Participar');
 const questions=await rows(db,'SELECT p.id,p.prompt,c.id AS choice,c.label FROM teacherdesk.question p JOIN teacherdesk.choice c ON c.question_id=p.id WHERE p.quiz_id=$1 ORDER BY p.position,c.position',[s.quiz_id]);
 const fields=Map.groupBy(questions,q=>q.id);
 return '<h2>'+esc(s.title)+'</h2>'+form([...fields.values()].map(options=>'<fieldset><legend>'+esc(options[0].prompt)+'</legend>'+options.map(o=>'<label><input required type="radio" name="'+o.id+'" value="'+o.choice+'">'+esc(o.label)+'</label>').join('')+'</fieldset>').join(''),'Entregar respostas');
}});
