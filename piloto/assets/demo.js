'use strict';
const main = document.querySelector('main');
const route = location.pathname.split('/').filter(Boolean)[0] || 'inicio';
const link = (to,label,secondary=false) => '<a class="btn '+(secondary?'secondary':'')+'" href="/'+to+'/">'+label+'</a>';
const meta = '<p class="eyebrow">Biologia · 2º ano B</p>';
const questions = [
 ['Qual é a principal fonte de energia da fotossíntese?', ['Luz solar','Calor do solo','Vento'],0,'A clorofila absorve energia luminosa.'],
 ['Qual gás a planta absorve para produzir açúcares?', ['Oxigênio','Gás carbônico','Nitrogênio'],1,'O carbono do gás carbônico é incorporado aos açúcares.'],
 ['Em qual estrutura das células das folhas ocorre a fotossíntese?', ['Núcleo','Mitocôndria','Cloroplasto'],2,'Os cloroplastos contêm a clorofila e as estruturas que realizam a fotossíntese.']
];
const key='teacherdesk-caderno-resultado-v1';
function art(){
 const canvas=document.querySelector('canvas');if(!canvas)return;
 const c=canvas.getContext('2d');c.scale(2,2);c.translate(146,300);c.rotate(0.32);
 function leaf(x,y,angle,len,w){
  c.save();c.translate(x,y);c.rotate(angle);
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w,-len*.28,-w*.65,-len*.68,0,-len);c.bezierCurveTo(w*.72,-len*.62,w,-len*.25,0,0);
  c.fillStyle='#91a97d';c.fill();c.strokeStyle='#365c43';c.lineWidth=1.2;c.stroke();
  c.beginPath();c.moveTo(0,0);c.lineTo(0,-len);c.stroke();
  for(let i=1;i<16;i++){let t=i/17;let width=w*.64*Math.sin(t*Math.PI);for(const dir of [-1,1]){c.beginPath();c.moveTo(0,-len*t);c.quadraticCurveTo(dir*width*.6,-len*t-4,dir*width,-len*t-11);c.lineWidth=.75;c.stroke()}}
  c.restore()
 }
 c.strokeStyle='#345b41';c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(3,-135,0,-238);c.stroke();
 for(let i=0;i<5;i++){const y=-38-i*37;let len=99-i*10;leaf(1,y,-1.02+i*.06,len,25-i*2);leaf(1,y-9,.98-i*.05,len+6,27-i*2)}leaf(0,-219,.02,64,16)
}
function hero(isLogin){
 main.innerHTML='<section class="hero"><div><div class="lead"><p class="eyebrow">'+(isLogin?'Acesso do professor':'Caderno de aula · Biologia')+'</p><h1>'+(isLogin?'Entrar no caderno':'Aula de<br>fotossíntese')+'</h1><p class="intro">'+(isLogin?'Use o perfil fictício da professora Lia para conduzir a atividade.':'Abra o caderno da professora ou participe de um quiz sobre como as plantas usam a luz.')+'</p></div><div class="actions">'+(isLogin?link('painel','Entrar como Lia →'):link('professor','Sou professor →'))+link('quiz','Participar do quiz',true)+'</div><p class="meta" style="margin-top:16px">Demonstração com dados fictícios. Acesso sem cadastro.</p></div><figure class="plate"><canvas width="720" height="640" role="img" aria-label="Ilustração botânica de uma haste com folíolos e nervuras"></canvas><figcaption><strong>Estudo de folha</strong><span>Botânica · Fig. 01</span></figcaption></figure></section>';art()
}
function shell(title,body){main.innerHTML='<section class="sheet"><div class="lead">'+meta+'<h1>'+title+'</h1></div>'+body+'</section>'}
function panel(){
 shell('Painel da professora','<div class="block"><div class="row"><h2>Fotossíntese</h2><span class="status">● Quiz disponível</span></div><p class="meta">Professora Lia · 3 perguntas</p><div class="actions"><button id="qr">Mostrar QR</button><button class="secondary" id="copy">Copiar link</button>'+link('quiz','Abrir quiz',true)+'</div><p role="status" id="copied"></p></div><div class="block"><h2>Relatório da atividade</h2><p>Confira os acertos por pergunta da turma fictícia.</p><div class="actions">'+link('relatorio','Ver relatório →',true)+'</div></div><dialog><h2>Participar do quiz</h2><img src="/assets/quiz.png" alt="QR para a aula de fotossíntese"><form method="dialog"><button>Fechar</button></form></dialog>');
 document.querySelector('#qr').onclick=()=>document.querySelector('dialog').showModal();
 document.querySelector('#copy').onclick=async()=>{const url=new URL('/quiz/',location.origin).href;try{await navigator.clipboard.writeText(url);document.querySelector('#copied').textContent='Link copiado.'}catch{document.querySelector('#copied').textContent=url}}
}
function report(){
 let last;try{last=JSON.parse(sessionStorage.getItem(key))}catch{}
 const totals=[8,6,7],has=Array.isArray(last)&&last.length===3&&last.every(x=>typeof x==='boolean');const n=9+Number(has);
 shell('Relatório da aula','<h2 class="block">Fotossíntese</h2><p>9 participações fictícias de exemplo.'+(has?' Inclui também sua última tentativa nesta aba.':'')+'</p><div class="metrics"><div><strong>'+n+'</strong><small>Participações</small></div><div><strong>3</strong><small>Perguntas</small></div></div>'+questions.map((q,i)=>'<div class="block"><p>'+q[0]+'</p><strong>'+(totals[i]+Number(has&&last[i]))+' de '+n+' acertaram</strong></div>').join('')+'<div class="actions">'+link('painel','Voltar ao painel',true)+'</div>')
}
let index=0,selected=null,recorded=false,answers=[],start=0,clock;
function elapsed(){let n=Math.floor((Date.now()-start)/1000);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
function question(){
 selected=null;recorded=false;const q=questions[index];
 shell('Fotossíntese','<div class="quiz block"><div class="row"><strong>Pergunta '+(index+1)+' de 3</strong><small>Tempo <span id="time">'+elapsed()+'</span></small></div><div class="bar"><span style="width:'+((index+1)/3*100)+'%"></span></div><h2 tabindex="-1">'+q[0]+'</h2>'+q[1].map((a,i)=>'<button class="choice" aria-pressed="false"><span class="letter">'+String.fromCharCode(65+i)+'</span>'+a+'</button>').join('')+'<p class="notice" role="status"></p><div class="actions"><button id="submit">Confirmar resposta</button></div></div>');
 document.querySelector('h2').focus();const choices=[...document.querySelectorAll('.choice')],notice=document.querySelector('.notice'),submit=document.querySelector('#submit');
 choices.forEach((b,i)=>b.onclick=()=>{if(recorded)return;selected=i;choices.forEach((a,j)=>a.setAttribute('aria-pressed',String(i===j)));notice.textContent=''});
 submit.onclick=()=>{if(recorded){if(++index<questions.length)question();else finish();return}if(selected===null){notice.textContent='Escolha uma alternativa para continuar.';return}recorded=true;const correct=selected===q[2];answers.push(correct);choices.forEach(b=>b.disabled=true);notice.textContent=(correct?'Resposta correta. ':'Resposta incorreta. ')+q[3];submit.textContent=index===2?'Ver resultado':'Próxima pergunta'}
}
function finish(){clearInterval(clock);try{sessionStorage.setItem(key,JSON.stringify(answers))}catch{}shell('Quiz concluído','<div class="block"><h2>'+answers.filter(Boolean).length+' de 3 acertos</h2><p>Fotossíntese · Tempo total '+elapsed()+'</p><div class="actions">'+link('quiz','Tentar novamente')+link('relatorio','Explorar relatório',true)+'</div></div>')}
function quiz(){shell('Fotossíntese','<div class="block"><h2>Quiz da aula</h2><p>Você participa como aluno de demonstração. Responda a três perguntas, uma por vez, no seu ritmo.</p><div class="actions"><button id="begin">Começar quiz →</button></div></div>');document.querySelector('#begin').onclick=()=>{start=Date.now();question();clock=setInterval(()=>{const el=document.querySelector('#time');if(el)el.textContent=elapsed()},1000)}}
if(route==='painel')panel();else if(route==='relatorio')report();else if(route==='quiz')quiz();else hero(route==='professor');
