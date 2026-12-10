import {randomInt} from 'node:crypto';
import {modules,form,input,list,esc,value,fail} from './desk.mjs';
modules.set('/mesa/sorteio',{title:'Sorteio',async run({post,data}){
 const source=data.get('itens')||'',amount=data.get('quantidade')||'1',repeat=data.has('repetir');
 const controls=form('<label>Nomes ou itens (um por linha)<textarea required name="itens">'+esc(source)+'</textarea></label><label>Quantidade<input required type="number" min="1" max="500" name="quantidade" value="'+esc(amount)+'"></label><label><input type="checkbox" name="repetir" '+(repeat?'checked':'')+'>Permitir repetição</label>','Sortear');
 if(!post)return controls;
 const pool=[...new Set(value(data,'itens',16000).split('\n').map(s=>s.trim()).filter(Boolean))],n=Number(amount);
 if(!Number.isInteger(n)||n<1||n>500||(!repeat&&n>pool.length))fail('Confira a quantidade e a lista.');
 const picked=[];
 for(let i=0;i<n;i++){const index=randomInt(pool.length);picked.push(esc(pool[index]));if(!repeat)pool.splice(index,1);}
 return controls+'<h2>Resultado</h2>'+list(picked);
}});
