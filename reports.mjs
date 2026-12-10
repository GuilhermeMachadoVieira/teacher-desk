import {modules,rows,select,esc,fail} from './desk.mjs';
import {subjects,groups} from './classes.mjs';
function csvCell(value){
 const s=String(value??'');
 return '"'+(/^[\s]*[=+@-]|^[\t\r\n]/.test(s)?"'":"")+s.replaceAll('"','""')+'"';
}
modules.set('/mesa/relatorios',{title:'Relatórios',async run({db,user,params,post}){
 if(post)fail('Use os filtros do relatório.');
 const from=params.get('inicio')||null,to=params.get('fim')||null;
 if(from&&to&&from>to)fail('Confira o período.');
 const items=await rows(db,`SELECT d.name AS disciplina,g.name AS turma,q.title AS quiz,s.id AS sessao,
 to_char(s.opened_at AT TIME ZONE 'America/Sao_Paulo','YYYY-MM-DD') AS dia,count(r.attempt_id) AS entregas,
 coalesce(sum(r.correct),0) AS acertos,coalesce(sum(r.answered),0) AS respostas
 FROM teacherdesk.session s JOIN teacherdesk.quiz q ON q.id=s.quiz_id
 JOIN teacherdesk.class_group g ON g.id=s.group_id JOIN teacherdesk.subject d ON d.id=g.subject_id
 LEFT JOIN teacherdesk.results r ON r.session_id=s.id AND r.teacher_id=q.teacher_id
 WHERE q.teacher_id=$1 AND d.teacher_id=$1 AND ($2::uuid IS NULL OR d.id=$2) AND ($3::uuid IS NULL OR g.id=$3)
 AND ($4::date IS NULL OR (s.opened_at AT TIME ZONE 'America/Sao_Paulo')::date >= $4)
 AND ($5::date IS NULL OR (s.opened_at AT TIME ZONE 'America/Sao_Paulo')::date <= $5)
 GROUP BY d.name,g.name,q.title,s.id ORDER BY s.opened_at DESC,s.id`,[user,params.get('disciplina')||null,params.get('turma')||null,from,to]);
 const labels=['Disciplina','Turma','Quiz','Sessão','Data','Entregas','Acertos','Respostas'];
 const values=items.map(r=>[r.disciplina,r.turma,r.quiz,r.sessao,r.dia,r.entregas,r.acertos,r.respostas]);
 if(params.has('csv'))return {file:'\uFEFF'+[labels,...values].map(row=>row.map(csvCell).join(';')).join('\r\n')+'\r\n'};
 function filter(label,key,options){return select(label,key,[{id:'',name:'Todas'},...options]).replace('select required','select').replace('value="'+esc(params.get(key)||'')+'"','selected value="'+esc(params.get(key)||'')+'"');}
 const exportParams=new URLSearchParams(params);exportParams.set('csv','1');
 return '<form>'+filter('Disciplina','disciplina',await subjects(db,user))+filter('Turma','turma',await groups(db,user))+'<label>Início<input type="date" name="inicio" value="'+esc(from)+'"></label><label>Fim<input type="date" name="fim" value="'+esc(to)+'"></label><button>Aplicar filtros</button></form><a href="?'+esc(exportParams)+'">Exportar CSV</a>'+(items.length?'<div class="scroll"><table><thead><tr>'+labels.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+values.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'<p>Nenhuma sessão neste período.</p>');
}});
