const form=document.querySelector('form');
const status=document.querySelector('[role=status]');
async function post(path,data){
  const response=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  if(!response.ok) throw new Error(String(response.status));
  return response.status;
}
form.addEventListener('submit',async event=>{
  event.preventDefault();
  const button=form.querySelector('button');
  button.disabled=true;
  const data=Object.fromEntries(new FormData(form));
  const mode=form.dataset.mode;
  try {
    switch(mode){
      case 'register':
        data.name=data.name.trim();
        if(!data.name) throw new Error('name');
        if(await post('/api/auth/sign-up/email',data)===202){status.textContent='Confira seu e-mail para confirmar o cadastro.';return;}
        break;
      case 'login': await post('/api/auth/sign-in/email',data);break;
      case 'profile': await post('/api/perfil',data);break;
      case 'recover':
        await post('/api/auth/request-password-reset',{email:data.email,redirectTo:location.origin+'/nova-senha'});
        status.textContent='Se a conta existir, você receberá um link de recuperação.';
        return;
      case 'reset':
        await post('/api/auth/reset-password',{newPassword:data.password,token:new URLSearchParams(location.search).get('token')});
        location.replace('/entrar');return;
    }
    location.assign('/perfil');
  } catch (error) {
    if(error.message==='429'){
      status.textContent='Muitas tentativas. Aguarde um minuto antes de tentar novamente.';
      return;
    }
    status.textContent=mode==='login'?'Não foi possível entrar. Confira o e-mail e a senha.':mode==='reset'?'Confira a senha ou solicite um novo link.':'Não foi possível concluir. Confira os dados e tente novamente.';
  } finally {button.disabled=false;}
});
document.querySelector('#logout')?.addEventListener('click',async()=>{
  try {await post('/api/auth/sign-out',{});location.replace('/entrar');}
  catch {status.textContent='Não foi possível sair. Tente novamente.';}
});
