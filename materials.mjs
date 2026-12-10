import {modules,rows,form,input,select,esc,value,fail} from './desk.mjs';
import {subjects} from './classes.mjs';
modules.set('/mesa/materiais',{title:'Bibliografia e materiais',async run({db,user,data,post,path,params}){
 if(post){
 const url=(data.get('url')||'').trim(),ref=(data.get('referencia')||'').trim(),file=data.get('arquivo'),hasFile=file?.size>0;
 if(url && !/^https?:\/\//i.test(url))fail('Use um link HTTP ou HTTPS.');
 if(!url&&!ref&&!hasFile)fail('Inclua uma referência, link ou arquivo.');
 if(hasFile&&file.size>2*1024*1024)fail('Use um arquivo de até 2 MB.');
 const lesson=data.get('aula')||null;
 const added=await rows(db,'INSERT INTO teacherdesk.material(subject_id,lesson_id,title,reference,url,filename,attachment) SELECT s.id,$3,$4,$5,$6,$7,$8 FROM teacherdesk.subject s WHERE s.id=$1 AND s.teacher_id=$2 AND ($3::uuid IS NULL OR EXISTS(SELECT 1 FROM teacherdesk.lesson l JOIN teacherdesk.class_group g ON g.id=l.group_id WHERE l.id=$3 AND g.subject_id=s.id)) RETURNING id',[data.get('disciplina'),user,lesson,value(data,'titulo'),ref,url,hasFile?file.name:null,hasFile?Buffer.from(await file.arrayBuffer()):null]);
 if(!added.length)fail('Confira a disciplina e a aula selecionadas.');
 return {redirect:path};
 }
 if(params.has('arquivo')){
 const [m]=await rows(db,'SELECT attachment,filename FROM teacherdesk.material m JOIN teacherdesk.subject s ON s.id=m.subject_id WHERE m.id=$1 AND s.teacher_id=$2 AND attachment IS NOT NULL',[params.get('arquivo'),user]);
 if(!m)fail('Arquivo indisponível');
 return {attachment:Buffer.from(m.attachment),filename:m.filename};
 }
 const ss=await subjects(db,user),lessons=await rows(db,"SELECT l.id,s.name || ' · ' || g.name || ' · ' || l.day::text AS name FROM teacherdesk.lesson l JOIN teacherdesk.class_group g ON g.id=l.group_id JOIN teacherdesk.subject s ON s.id=g.subject_id WHERE s.teacher_id=$1 ORDER BY day DESC",[user]);
 let html=ss.length?form(input('Título','titulo')+select('Disciplina','disciplina',ss)+select('Aula (opcional)','aula',[{id:'',name:'Somente disciplina'},...lessons]).replace('select required','select')+'<label>Referência<textarea name="referencia"></textarea></label><label>Link<input type="url" name="url"></label><label>Arquivo (até 2 MB)<input type="file" name="arquivo"></label>','Salvar material').replace('method="post"','method="post" enctype="multipart/form-data"'):'<p>Cadastre uma disciplina para guardar materiais.</p>';
 for(const m of await rows(db,'SELECT m.id,m.title,m.reference,m.url,m.filename,s.name FROM teacherdesk.material m JOIN teacherdesk.subject s ON s.id=m.subject_id WHERE s.teacher_id=$1 ORDER BY m.title',[user])){
 html+='<h2>'+esc(m.title)+'</h2><p>'+esc(m.name)+' · '+esc(m.reference)+'</p>'+(m.url?'<a href="'+esc(m.url)+'">Abrir link</a> ':'')+(m.filename?'<a href="?arquivo='+m.id+'">Baixar '+esc(m.filename)+'</a>':'');
 }return html;
}});
