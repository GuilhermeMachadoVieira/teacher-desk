import {modules,rows,form,input,area,hidden,list,esc,value,fail} from './desk.mjs';
import {token,digest,cookie,setCookie,share} from './sessions.mjs';
async function totals(db,p){
 const counts=await rows(db,'SELECT choice,count(*) AS n FROM teacherdesk.vote WHERE poll_id=$1 GROUP BY choice',[p.id]);
 return list(p.options.map((s,i)=>esc(s)+' · '+(counts.find(r=>r.choice===i)?.n||0)));
}
modules.set('/mesa/enquetes',{title:'Enquetes',async run({db,user,data,post,path,origin}){
 if(post){
 if(data.has('encerrar'))await db.query('UPDATE teacherdesk.poll SET closed=true WHERE id=$1 AND teacher_id=$2',[data.get('encerrar'),user]);
 else{
 const options=value(data,'opcoes',4000).split('\n').map(x=>x.trim()).filter(Boolean);
 if(new Set(options).size!==options.length||options.length<2||options.length>30)fail('Use de 2 a 30 opções diferentes.');
 await db.query('INSERT INTO teacherdesk.poll(teacher_id,title,options,visible) VALUES($1,$2,$3,$4)',[user,value(data,'pergunta'),options,data.has('visivel')]);
 }return {redirect:path};}
 let html=form(input('Pergunta','pergunta')+area('Opções (uma por linha)','opcoes')+'<label><input type="checkbox" name="visivel">Mostrar contagem aos participantes</label>','Abrir votação');
 for(const p of await rows(db,'SELECT * FROM teacherdesk.poll WHERE teacher_id=$1 ORDER BY title',[user])){
 html+='<h2>'+esc(p.title)+'</h2>'+(p.closed?'Encerrada':await share(origin,'/participar/enquete',p.id)+form(hidden('encerrar',p.id),'Encerrar votação'))+await totals(db,p);
 }return html;
}});
modules.set('/participar/enquete',{title:'Votar',async run({db,req,res,post,path,data}){
 const id=path.split('/')[3],name='td_vote_'+id;
 const [p]=await rows(db,'SELECT * FROM teacherdesk.poll WHERE id=$1',[id]);
 if(!p)fail('Enquete indisponível');
 let key=cookie(req,name);
 if(!key){if(post)fail('Abra a página de votação primeiro');key=token();setCookie(res,name,key,path);}
 if(post){
 const choice=value(data,'opcao');
 if(!/^\d+$/.test(choice)||Number(choice)>=p.options.length)fail('Opção inválida');
 await db.query('INSERT INTO teacherdesk.vote SELECT id,$2,$3 FROM teacherdesk.poll WHERE id=$1 AND NOT closed FOR SHARE ON CONFLICT DO NOTHING',[id,digest(key),Number(choice)]);
 return {redirect:path};
 }
 const voted=(await rows(db,'SELECT 1 FROM teacherdesk.vote WHERE poll_id=$1 AND voter=$2',[id,digest(key)])).length;
 return '<h2>'+esc(p.title)+'</h2>'+(p.closed?'Votação encerrada':voted?'Voto registrado':form(p.options.map((s,i)=>'<label><input required type="radio" name="opcao" value="'+i+'">'+esc(s)+'</label>').join(''),'Votar'))+(p.visible?await totals(db,p):'');
}});
