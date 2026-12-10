import {modules,rows,form,input,area,select,hidden,esc,value,fail} from './desk.mjs';
import {groups} from './classes.mjs';
modules.set('/mesa/aulas',{title:'Calendário e diário',async run({db,user,data,post,path,params}){
 if(post){
 let result;
 if(data.has('aula'))result=await rows(db,'UPDATE teacherdesk.lesson l SET journal=$3 FROM teacherdesk.class_group g JOIN teacherdesk.subject s ON s.id=g.subject_id WHERE l.id=$1 AND s.teacher_id=$2 AND l.group_id=g.id RETURNING l.id',[data.get('aula'),user,value(data,'registro',8000)]);
 else result=await rows(db,'INSERT INTO teacherdesk.lesson(group_id,day,plan) SELECT g.id,$3,$4 FROM teacherdesk.class_group g JOIN teacherdesk.subject s ON s.id=g.subject_id WHERE g.id=$1 AND s.teacher_id=$2 RETURNING id',[data.get('turma'),user,data.get('data'),value(data,'plano',8000)]);
 if(!result.length)fail('Aula ou turma indisponível');
 return {redirect:path};
 }
 const classes=await groups(db,user);
 let html=classes.length?form(select('Turma','turma',classes)+input('Data','data','date')+area('Plano de aula','plano'),'Agendar aula'):'<p>Cadastre uma turma para planejar aulas.</p>';
 html+='<form><label>Mês<input type="month" name="mes"></label><button>Filtrar agenda</button></form>';
 for(const l of await rows(db,"SELECT l.*,to_char(day,'DD/MM/YYYY') AS date_label,g.name,s.name AS subject FROM teacherdesk.lesson l JOIN teacherdesk.class_group g ON g.id=l.group_id JOIN teacherdesk.subject s ON s.id=g.subject_id WHERE s.teacher_id=$1 AND ($2='' OR to_char(day,'YYYY-MM')=$2) ORDER BY day,g.name",[user,params.get('mes')||''])){
 html+='<h2>'+esc(l.date_label)+' · '+esc(l.subject)+' · '+esc(l.name)+'</h2><p>'+esc(l.plan)+'</p>'+form(hidden('aula',l.id)+'<label>Diário de aula<textarea required name="registro">'+esc(l.journal)+'</textarea></label>','Salvar registro');
 }return html;
}});
