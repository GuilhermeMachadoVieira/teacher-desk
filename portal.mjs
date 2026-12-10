import {connectDatabase,prepare} from './supabase-db.mjs';
import {supabaseIdentity} from './supabase-auth.mjs';
import './reports.mjs';
import './materials.mjs';
import './draw.mjs';
import './lessons.mjs';
import './polls.mjs';
import './sessions.mjs';
import './quizzes.mjs';
import {routeDesk} from './desk.mjs';
import './classes.mjs';
import http from 'node:http';
import { randomBytes, randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { betterAuth } from 'better-auth';
import { fromNodeHeaders, toNodeHandler } from 'better-auth/node';
import { getMigrations } from 'better-auth/db/migration';
import { KyselyPGlite } from 'kysely-pglite';
import { PGlite } from '@electric-sql/pglite';
import { migrate } from './local-db.mjs';

const pages = {
  '/entrar': ['Entrar', 'login'],
  '/cadastro': ['Criar conta de professor', 'register'],
  '/recuperar': ['Recuperar acesso', 'recover'],
  '/nova-senha': ['Escolher nova senha', 'reset'],
  '/perfil': ['Meu perfil', 'profile']
};
const escape = value => value.replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
function page(title, mode, profile, email) {
  const field = (label, name, type, attrs) => '<label>'+label+'<input required name="'+name+'" type="'+type+'" '+attrs+'></label>';
  const name = field('Nome de exibição','name','text','maxlength="80" autocomplete="name" value="'+escape(profile)+'"');
  const mail = field('E-mail','email','email','autocomplete="email"');
  const password = field('Senha','password','password',mode==='login'?'autocomplete="current-password"':'autocomplete="new-password" minlength="12" maxlength="128"');
  const fields = {register:name+mail+password,login:mail+password,recover:mail,reset:password,profile:name};
  const buttons = {register:'Criar conta',login:'Entrar',recover:'Solicitar recuperação',reset:'Salvar nova senha',profile:'Salvar nome'};
  return '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+' · TeacherDesk</title><link rel="stylesheet" href="/portal.css"><body><header>TeacherDesk '+(profile?'· '+escape(profile):'')+'</header><main><h1>'+title+'</h1>'+(email?'<p>'+escape(email)+'</p>':'')+'<form data-mode="'+mode+'">'+fields[mode]+'<button>'+buttons[mode]+'</button></form><p role="status" aria-live="polite"></p><nav>'+(mode==='profile'?'<a href="/mesa/turmas">Área docente</a><button id="logout">Sair da conta</button>':mode==='login'?'<a href="/cadastro">Criar conta</a><a href="/recuperar">Esqueci minha senha</a>':'<a href="/entrar">Voltar ao login</a>')+'</nav></main><script src="/portal-client.js" defer></script></body></html>';
}

export async function createPortal(directory, origin) {
  const remote=process.env.TEACHERDESK_BACKEND==='supabase';
  const db=remote?connectDatabase():new PGlite(join(directory,'../.local-db'));
  if(remote)await prepare(db);else await migrate(db);
  let auth,handler,closeIdentity=async()=>{};
  if(!remote){
  await mkdir(directory,{recursive:true,mode:0o700});
  const secretPath=join(directory,'auth-secret');
  try { await writeFile(secretPath,randomBytes(48).toString('hex'),{flag:'wx',mode:0o600}); }
  catch(e){ if(e.code!=='EEXIST') throw e; }
  const provider=new KyselyPGlite(join(directory,'identity'));
  const config={
    baseURL:origin, secret:await readFile(secretPath,'utf8'),
    database:{dialect:provider.dialect,type:'postgres'},
    advanced:{database:{generateId:'uuid'}},
    rateLimit:{enabled:true},
    emailAndPassword:{enabled:true,minPasswordLength:12,revokeSessionsOnPasswordReset:true,
      async sendResetPassword({user,url}) {
        const inbox=join(directory,'mail');
        await mkdir(inbox,{recursive:true,mode:0o700});
        await writeFile(join(inbox,randomUUID()+'.json'),JSON.stringify({to:user.email,url}),{mode:0o600});
      }}
  };
  await (await getMigrations(config)).runMigrations();
  auth=betterAuth(config);
  handler=toNodeHandler(auth);
    closeIdentity=()=>provider.client.close();
  }
  const handlerRequest=async(req,res)=>{
    const path=new URL(req.url,origin).pathname;
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Referrer-Policy','same-origin');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; form-action 'self'");
    const send=(code,data='',type='text/plain; charset=utf-8')=>{res.writeHead(code,{'Content-Type':type});res.end(data);};
    const redirect=location=>{res.writeHead(303,{Location:location});res.end();};
    try {
      if(req.headers.host!==new URL(origin).host) return send(403);
      if(req.method==='POST' && req.headers.origin!==origin) return send(403);
      const identity=remote?supabaseIdentity(req,res,origin):null;
      const getSession=()=>remote?identity.session():auth.api.getSession({headers:fromNodeHeaders(req.headers)});
      if(path.startsWith('/api/auth/')) return remote?await identity.handle(path,send,redirect):await handler(req,res);
      if(req.method==='GET' && ['/portal-client.js','/portal.css'].includes(path)) {
        return send(200,await readFile(new URL('.'+path,import.meta.url)),path.endsWith('.js')?'application/javascript':'text/css');
      }
      if(path.startsWith('/mesa/') || path.startsWith('/participar/')){
        const user=path.startsWith('/mesa/')?(await getSession())?.user.id:null;
        return await routeDesk({req,res,path,origin,db,user,send,redirect});
      }
      if(path==='/') return redirect('/perfil');
      if(path==='/perfil' || path==='/api/perfil'){
        const session=await getSession();
        if(!session) return path==='/perfil'?redirect('/entrar'):send(401);
        const {id,name,email}=session.user;
        if(req.method==='POST' && path==='/api/perfil'){
          let body='';
          for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>2048)return send(413);}
          const fields=JSON.parse(body);
          if(Object.keys(fields).length!==1 || typeof fields.name!=='string') return send(400);
          const value=fields.name.trim();
          if(!value || [...value].length>80) return send(400);
          await db.query('INSERT INTO teacherdesk.teacher_profile VALUES ($1,$2) ON CONFLICT(id) DO UPDATE SET display_name=excluded.display_name',[id,value]);
          return send(204);
        }
        if(req.method!=='GET' || path!=='/perfil')return send(405);
        const initial=[...name.trim()].slice(0,80).join('') || 'Professor';
        await db.query('INSERT INTO teacherdesk.teacher_profile VALUES ($1,$2) ON CONFLICT DO NOTHING',[id,initial]);
        const {rows}=await db.query('SELECT display_name FROM teacherdesk.teacher_profile WHERE id=$1',[id]);
        return send(200,page(...pages[path],rows[0].display_name,email),'text/html; charset=utf-8');
      }
      if(req.method==='GET' && Object.hasOwn(pages,path))return send(200,page(...pages[path],'',''),'text/html; charset=utf-8');
      send(404);
    } catch(e){send(e instanceof SyntaxError?400:500);}
  };
  return {handlerRequest,close:async()=>{await db.close();await closeIdentity();}};
}
export async function startPortal(directory,port=3000){
  const portal=await createPortal(directory,'http://127.0.0.1:'+port);
  const server=http.createServer(portal.handlerRequest);
  await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok));
  return async()=>{await new Promise(done=>server.close(done));await portal.close();};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const port=Number(process.env.PORT || 3000);
  const close=await startPortal(resolve(process.env.TEACHERDESK_STATE || '.local-auth'),port);
  console.log('TeacherDesk disponível em http://127.0.0.1:'+port);
  process.once('SIGTERM',async()=>{await close();process.exit(0);});
}
