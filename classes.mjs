import {modules,rows,form,input,select,list,esc,value,hidden,fail} from './desk.mjs';
export const subjects=(db,user)=>rows(db,'SELECT id,name FROM teacherdesk.subject WHERE teacher_id=$1 ORDER BY name',[user]);
export const groups=(db,user)=>rows(db,'SELECT g.id,s.name || \' · \' || g.name AS name FROM teacherdesk.class_group g JOIN teacherdesk.subject s ON s.id=g.subject_id WHERE s.teacher_id=$1 ORDER BY 2',[user]);
modules.set('/mesa/turmas',{title:'Disciplinas e turmas',async run({db,user,data,post,path}){
 if(post){
 const name=value(data,'nome');
 if(data.get('tipo')==='disciplina')await db.query('INSERT INTO teacherdesk.subject(teacher_id,name) VALUES($1,$2)',[user,name]);
 else if(!(await rows(db,'INSERT INTO teacherdesk.class_group(subject_id,name) SELECT id,$3 FROM teacherdesk.subject WHERE id=$1 AND teacher_id=$2 RETURNING id',[data.get('disciplina'),user,name])).length)fail('Disciplina inválida');
 return {redirect:path};
 }
 const ss=await subjects(db,user);
 return form(hidden('tipo','disciplina')+input('Disciplina','nome'),'Cadastrar disciplina')+list(ss.map(s=>esc(s.name)))+
 (ss.length?form(select('Disciplina','disciplina',ss)+input('Turma','nome'),'Cadastrar turma'):'')+list((await groups(db,user)).map(g=>esc(g.name)));
}});
