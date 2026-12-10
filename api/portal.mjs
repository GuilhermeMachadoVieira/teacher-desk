import {createPortal} from '../portal.mjs';
let ready;
export default async function handler(req,res){
  if(process.env.TEACHERDESK_BACKEND!=='supabase')throw Error('Configure o backend Supabase.');
  const origin=process.env.TEACHERDESK_ORIGIN || 'https://'+process.env.VERCEL_URL;
  ready ??= createPortal(null,origin).catch(error=>{ready=undefined;throw error;});
  const portal=await ready;
  return portal.handlerRequest(req,res);
}
