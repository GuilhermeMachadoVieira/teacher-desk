import {createServerClient,parseCookieHeader,serializeCookieHeader} from '@supabase/ssr';

export function supabaseIdentity(req,res,origin,env=process.env){
  const url=env.NEXT_PUBLIC_SUPABASE_URL,key=env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if(!url||!key)throw Error('Configuração do Supabase Auth incompleta.');
  const client=createServerClient(url,key,{cookieOptions:{httpOnly:true,sameSite:'lax',secure:origin.startsWith('https:')},cookies:{
    getAll:()=>parseCookieHeader(req.headers.cookie||'').filter(c=>typeof c.value==='string'),
    setAll:cookies=>res.setHeader('Set-Cookie',[...(res.getHeader('Set-Cookie')||[]),...cookies.map(c=>serializeCookieHeader(c.name,c.value,c.options))])
  }});
  const auth=client.auth;
  return {
    async session(){
      const {data,error}=await auth.getUser();
      if(error||!data.user)return null;
      const u=data.user;
      return {user:{id:u.id,email:u.email,name:typeof u.user_metadata?.name==='string'?u.user_metadata.name:'Professor'}};
    },
    async handle(path,send,redirect){
      if(path==='/api/auth/callback' && req.method==='GET'){
        const params=new URL(req.url,origin).searchParams,code=params.get('code');
        if(!code || (await auth.exchangeCodeForSession(code)).error)return send(400,'Link inválido ou expirado. Solicite outro no mesmo navegador.');
        return redirect(params.get('fluxo')==='recuperacao'?'/nova-senha':'/perfil');
      }
      if(req.method!=='POST')return send(405);
      let body='';for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>4096)return send(413);}
      const d=JSON.parse(body || '{}');
      let result;
      switch(path){
        case '/api/auth/sign-up/email':
          if(!d.name?.trim()||d.name.length>80||typeof d.password!=='string'||d.password.length<12)return send(400);
          result=await auth.signUp({email:d.email,password:d.password,options:{data:{name:d.name.trim()},emailRedirectTo:origin+'/api/auth/callback'}});
          if(!result.error&&!result.data.session)return send(202);
          break;
        case '/api/auth/sign-in/email': result=await auth.signInWithPassword({email:d.email,password:d.password});break;
        case '/api/auth/sign-out':result=await auth.signOut({scope:'local'});break;
        case '/api/auth/request-password-reset':
          result=await auth.resetPasswordForEmail(d.email,{redirectTo:origin+'/api/auth/callback?fluxo=recuperacao'});break;
        case '/api/auth/reset-password':
          if(typeof d.newPassword!=='string'||d.newPassword.length<12)return send(400);
          result=await auth.updateUser({password:d.newPassword});
          if(!result.error)result=await auth.signOut();
          break;
        default:return send(404);
      }
      return send(result.error?(result.error.status===429?429:400):204);
    }
  };
}
