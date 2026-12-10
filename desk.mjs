export const modules=new Map();
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export function fail(message){throw Object.assign(new Error(message),{status:400});}
export function value(data,key,max=120){const s=(data.get(key)||'').trim();if(!s||s.length>max)fail('Confira o campo '+key);return s;}
export async function rows(db,sql,args=[]){return (await db.query(sql,args)).rows;}
export const form=(fields,button)=>'<form method="post">'+fields+'<button>'+esc(button)+'</button></form>';
export const input=(label,key,type='text')=>'<label>'+esc(label)+'<input required type="'+type+'" name="'+key+'"></label>';
export const area=(label,key)=>'<label>'+esc(label)+'<textarea required name="'+key+'"></textarea></label>';
export const select=(label,key,list)=>'<label>'+esc(label)+'<select required name="'+key+'">'+list.map(o=>'<option value="'+esc(o.id)+'">'+esc(o.name)+'</option>').join('')+'</select></label>';
export const hidden=(key,val)=>'<input type="hidden" name="'+key+'" value="'+esc(val)+'">';
export const list=items=>'<ul>'+items.map(s=>'<li>'+s+'</li>').join('')+'</ul>';
export async function routeDesk({req,res,path,origin,db,user,send,redirect}){
 const publicPage=path.startsWith('/participar/');
 if(!publicPage&&!user)return redirect('/entrar');
 const page=modules.get(publicPage?path.split('/').slice(0,3).join('/'):path);
 if(!page)return send(404);
 if(!['GET','POST'].includes(req.method))return send(405);
 let data=new URLSearchParams();
 if(req.method==='POST'){
   const multipart=(req.headers['content-type']||'').startsWith('multipart/form-data');
   const chunks=[];let size=0;
   for await(const chunk of req){size+=chunk.length;if(size>(multipart?2200000:65536))return send(413);chunks.push(chunk);}
   const body=Buffer.concat(chunks);
   data=multipart?await new Response(body,{headers:{'Content-Type':req.headers['content-type']}}).formData():new URLSearchParams(body.toString());
 }
 const params=new URL(req.url,origin).searchParams;
 const ctx={db,user,data,params,post:req.method==='POST',req,res,origin,path};
 try {
 const result=await page.run(ctx);
 if(result?.redirect)return redirect(result.redirect);
 if(result?.attachment){res.setHeader('Content-Disposition',"attachment; filename*=UTF-8''"+encodeURIComponent(result.filename));return send(200,result.attachment,'application/octet-stream');}
 if(result?.file){res.setHeader('Content-Disposition','attachment; filename="teacherdesk.csv"');return send(200,result.file,'text/csv; charset=utf-8');}
 const nav=publicPage?'':'<nav><a href="/perfil">Perfil</a>'+[...modules].filter(([url])=>url.startsWith('/mesa/')).map(([url,m])=>'<a href="'+url+'">'+esc(m.title)+'</a>').join(' ')+'</nav>';
 send(200,'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/portal.css"><title>'+esc(page.title)+' · TeacherDesk</title><header>TeacherDesk</header><main>'+nav+'<h1>'+esc(page.title)+'</h1>'+result+'</main></html>','text/html; charset=utf-8');
 }catch(e){if(e.status===400||['23505','23503','22P02','23514','22007','22008'].includes(e.code))return send(400,e.status?e.message:'Confira os dados informados.');throw e;}
}
