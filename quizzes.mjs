import {modules,rows,form,input,area,list,hidden,esc,value,fail} from './desk.mjs';
export const versions=(db,user)=>rows(db,'SELECT id,title AS name FROM teacherdesk.quiz WHERE teacher_id=$1 ORDER BY title,id',[user]);
function questions(body){
 return body.trim().split(/\n\s*\n/).map(block=>{
 const [prompt,...options]=block.split('\n').map(x=>x.trim());
 if(!prompt||options.length<2||options.filter(x=>x.startsWith('*')).length!==1||options.some(x=>!x.replace(/^\*/,'').trim()))fail('Inclua uma pergunta, duas alternativas e exatamente um gabarito por bloco.');
 return {prompt,options};
 });
}
modules.set('/mesa/quizzes',{title:'Quizzes',async run({db,user,data,post,path,params}){
 if(post){
 const title=value(data,'titulo'),body=value(data,'perguntas',20000),id=data.get('id');
 await db.transaction(async tx=>{
 const draft=id?await rows(tx,'UPDATE teacherdesk.draft SET title=$3,body=$4 WHERE id=$1 AND teacher_id=$2 RETURNING id',[id,user,title,body]):await rows(tx,'INSERT INTO teacherdesk.draft(teacher_id,title,body) VALUES($1,$2,$3) RETURNING id',[user,title,body]);
 if(!draft.length)fail('Rascunho indisponível');
 if(data.get('acao')!=='publicar')return;
 const [quiz]=await rows(tx,'INSERT INTO teacherdesk.quiz(teacher_id,title,draft_id) VALUES($1,$2,$3) RETURNING id',[user,title,draft[0].id]);
 for(const [i,{prompt,options}] of questions(body).entries()){
 const [q]=await rows(tx,'INSERT INTO teacherdesk.question(quiz_id,position,prompt) VALUES($1,$2,$3) RETURNING id',[quiz.id,i+1,prompt]);
 for(const [j,label] of options.entries()){
 const [c]=await rows(tx,'INSERT INTO teacherdesk.choice(question_id,position,label) VALUES($1,$2,$3) RETURNING id',[q.id,j+1,label.replace(/^\*/,'').trim()]);
 if(label.startsWith('*'))await tx.query('INSERT INTO teacherdesk.answer_key VALUES($1,$2)',[q.id,c.id]);
 }}
 });return {redirect:path};
 }
 const drafts=await rows(db,'SELECT * FROM teacherdesk.draft WHERE teacher_id=$1 ORDER BY title',[user]);
 const edit=drafts.find(d=>d.id===params.get('editar'));
 return '<p>Escreva uma pergunta por bloco, seguida de uma alternativa por linha. Marque a correta com * e separe as perguntas por uma linha vazia.</p>'+form(hidden('id',edit?.id||'')+'<label>Título<input required name="titulo" value="'+esc(edit?.title)+'"></label><label>Perguntas e alternativas<textarea required rows="9" name="perguntas">'+esc(edit?.body)+'</textarea></label><button name="acao" value="publicar">Publicar versão</button>','Salvar rascunho')+'<h2>Rascunhos</h2>'+list(drafts.map(d=>'<a href="?editar='+d.id+'">'+esc(d.title)+'</a>'))+'<h2>Versões publicadas</h2>'+list((await versions(db,user)).map(q=>esc(q.name)+' · '+q.id.slice(0,8)));
}});
