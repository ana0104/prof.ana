/* "Como estou indo?" e "Repetir os erros": usa as notas que a plataforma já guarda. Não tem matéria aqui.
   Entra depois do 8-app.js e completa as telas dele (início, menu, quizzes e resultado). */
(()=>{
 if(window.temDesempenho)return;window.temDesempenho=true;
 const NIVEIS=[[85,'Mandando muito bem!','Muito bem','#17734F','#DDF7EC'],[70,'Indo bem!','Indo bem','#2453CC','#E4ECFF'],[50,'No caminho!','No caminho','#8A5A00','#FFF1C7'],[0,'Bora treinar mais!','Vale treinar','#B23A0A','#FFF1E8']];
 const nivel=p=>NIVEIS.find(n=>p>=n[0]);
 const conta=m=>{const r={m,f:0,ac:0,to:0,er:0,mods:[]};for(const x of m.mods){r.er+=errosDe(m,x).length;const v=nq(m,x);if(v===null)continue;r.f++;r.ac+=+v;r.to+=x.quiz.length;r.mods.push({m,x,v:+v,p:+v/x.quiz.length*100})}r.p=r.to?Math.round(r.ac/r.to*100):null;return r};
 const soma=()=>{const l=MATS.map(conta),ac=l.reduce((a,r)=>a+r.ac,0),to=l.reduce((a,r)=>a+r.to,0);return{l,ac,to,f:l.reduce((a,r)=>a+r.f,0),t:MATS.reduce((a,m)=>a+m.mods.length,0),p:to?Math.round(ac/to*100):null}};
 /* medidor: meia-lua em quatro cores com ponteiro */
 const pt=(g,r)=>[100+r*Math.cos(Math.PI*(1-g/100)),96-r*Math.sin(Math.PI*(1-g/100))].map(n=>n.toFixed(1));
 const arco=(a,b,c)=>`<path d="M${pt(a,78)}A78 78 0 0 1 ${pt(b,78)}" stroke="${c}" stroke-width="20" fill="none"/>`;
 const medidor=p=>`<svg class="med" viewBox="0 0 200 112" aria-hidden="true">${arco(0,49,'#FF9B6B')}${arco(51,69,'#FFD23F')}${arco(71,84,'#8DB4FF')}${arco(86,100,'#5CC795')}${p===null?'':`<path d="M100 96L${pt(p,64)}" stroke="#1B1F3B" stroke-width="6" stroke-linecap="round"/>`}<circle cx="100" cy="96" r="9" fill="#1B1F3B"/></svg>`;
 const selo=p=>p===null?'<span class="selo v">Sem nota ainda</span>':`<span class="selo" style="color:${nivel(p)[3]};background:${nivel(p)[4]}">${nivel(p)[2]}</span>`;
 const plural=(n,a,b)=>`${n} ${n===1?a:b}`;

 function desempenho(){
  const s=soma(),rever=s.l.flatMap(r=>r.mods).filter(y=>y.p<70).sort((a,b)=>a.p-b.p).slice(0,3),sim=REC.filter(r=>ler('s-'+r.id)!==null);
  pinta(`<h1 class="tit">Como estou indo?</h1>
<div class="indo">${medidor(s.p)}<div><h2 class="gibi">${s.p===null?'Tudo pronto para começar!':nivel(s.p)[1]}</h2><p>${s.p===null?'Faça o primeiro quiz e o ponteiro começa a andar.':`Você acertou <b>${s.ac} de ${s.to}</b> perguntas (${s.p}%) em ${plural(s.f,'quiz','quizzes')}.`}</p></div></div>
<div class="reco"><section><h2 class="sub">Por matéria</h2><div class="porm">${s.l.map(r=>`<div class="lm" style="--c:${r.m.cor}"><button data-h="mq-${r.m.id}"><span class="l1"><b class="gibi">${r.m.nome}</b>${selo(r.p)}</span><span class="bar"><i style="width:${r.p||0}%"></i></span><small>${r.p===null?`0 de ${r.m.mods.length} quizzes feitos`:`${r.p}% de acertos, ${r.f} de ${r.m.mods.length} quizzes feitos`}</small></button>${r.er?`<button class="bt b rep" data-h="t-${r.m.id}">Repetir ${plural(r.er,'erro','erros')}</button>`:''}</div>`).join('')}</div></section>
<section><h2 class="sub">Vale rever</h2>${rever.length?rever.map(y=>`<button class="lin" data-h="e-${y.m.id}-${y.x.id}-0"><i class="bola" style="background:${y.m.cor}"></i><span>${y.x.t}</span><span class="selo n">${y.v} de ${y.x.quiz.length}</span></button>`).join(''):`<p>${s.p===null?'Os assuntos com mais erros vão aparecer aqui.':'Nada por enquanto. Continue assim!'}</p>`}
${sim.length?`<h2 class="sub simu">Simulados da recuperação</h2>${sim.map(r=>{const v=+ler('s-'+r.id);return `<button class="lin" data-h="recuperacao-${r.id}"><i class="bola" style="background:${r.cor}"></i><span>${r.nome}</span><span class="selo ${v<6?'n':''}">${v} de 10</span></button>`}).join('')}`:''}
<h2 class="sub simu">O que quer dizer</h2><ul class="leg">${NIVEIS.map(n=>`<li><span class="selo" style="color:${n[3]};background:${n[4]}">${n[2]}</span>${n[0]?`${n[0]}% de acertos ou mais`:'menos de 50%'}</li>`).join('')}</ul><p class="nota">Vale a sua melhor nota em cada quiz.</p></section></div>`,{aba:'ind',cam:'Como estou indo?'});
 }
 /* repetir os erros de uma matéria (até 10 por vez) */
 function repete(m){
  const l=m.mods.flatMap(x=>errosDe(m,x).map(n=>prepara(x,n)));
  if(!l.length)return vai('desempenho');
  Q={m,x:{t:'Repetir os erros'},i:0,tipo:'t',volta:'desempenho',qs:mistura(l).slice(0,10)};questao();
 }

 const inicio0=inicio,marca0=marca,resultado0=resultado,treino0=treino,pinta0=pinta;
 window.treino=m=>eRec(m)?treino0(m):repete(m);
 window.inicio=()=>{
  const h=location.hash.slice(1),t=/^t-(\w+)$/.exec(h),m=t&&MATS.find(y=>y.id===t[1]);
  if(h==='desempenho')return desempenho();
  if(m)return repete(m);
  inicio0();
  const s=soma(),n=$('.nums');
  if(n)n.outerHTML=`<button class="indo mini" data-h="desempenho">${medidor(s.p)}<span><b class="gibi">${s.p===null?'Como estou indo?':nivel(s.p)[1]}</b><small>${s.p===null?'Faça um quiz e veja o ponteiro andar.':`${s.p}% de acertos, ${s.f} de ${s.t} quizzes`}</small><u>Ver como estou indo</u></span></button>`;
 };
 window.marca=o=>{
  marca0(o);
  const d=$('#lado .fim');if(!d)return;
  const b=document.createElement('button');b.dataset.h='desempenho';b.textContent='Como estou indo?';b.className=o.aba==='ind'?'on':'';d.before(b);
 };
 const aviso=m=>{const n=conta(m).er;return n?`<button class="repq" data-h="t-${m.id}"><span class="gibi">Repetir ${plural(n,'erro','erros')}</span><span>Só as perguntas de ${m.nome} que você errou.</span></button>`:''};
 window.pinta=(h,o={})=>{
  pinta0(h,o);
  const g=o.aba==='qz'&&!o.foco&&$('#tela .grupos');if(!g)return;
  const m=MATS.find(y=>y.id===(location.hash.split('-')[1]||''))||MATS[0];
  g.insertAdjacentHTML('beforebegin',aviso(m));
 };
 window.resultado=()=>{
  resultado0();
  const falta=Q.qs.filter(q=>q.r===null||!q.o[q.r].ok);
  if(!falta.length||falta.length===Q.qs.length&&Q.qs.every(q=>q.r===null))return;
  const b=document.createElement('button');b.className='bt e reperr';b.textContent=`Repetir ${plural(falta.length,'erro','erros')}`;
  b.onclick=()=>{Q={...Q,i:0,tipo:'t',x:{t:'Repetir os erros'},qs:mistura(falta).map(q=>prepara(q.x,q.n))};questao()};
  $('.res').append(b);
 };
 const st=document.createElement('style');
 st.textContent=`.indo{display:grid;grid-template-columns:minmax(120px,200px) 1fr;gap:18px;align-items:center;width:100%;padding:16px 18px;border:2px solid var(--ink);border-radius:12px;box-shadow:5px 5px 0 #FFD23F;background:#fff}
.indo h2{font-size:31px}.indo p{margin-top:4px}.med{width:100%;height:auto}
.indo.mini{grid-template-columns:clamp(84px,30vw,150px) 1fr;gap:14px;padding:12px 16px}.indo.mini b,.indo.mini small,.indo.mini u{display:block}.indo.mini b{font-size:25px}.indo.mini small{font-size:15px;font-weight:700;color:var(--mut);line-height:1.25;margin-top:3px}.indo.mini u{margin-top:7px;font-size:15px;font-weight:800;color:var(--azul)}
.porm{display:grid;gap:14px;margin-top:12px}
.lm{border:2px solid color-mix(in srgb,var(--c) 72%,var(--ink));border-radius:12px;box-shadow:4px 4px 0 var(--c);padding:10px 14px 12px;display:grid;gap:9px}
.lm>button:first-child{display:grid;gap:7px;width:100%}.lm .l1{display:flex;justify-content:space-between;align-items:center;gap:10px}.lm .l1 b{font-size:23px}.lm small{font-size:14px;font-weight:700;color:var(--mut)}
.lm .bar{background:#ECEEF5}.lm .bar i{background:color-mix(in srgb,var(--c) 72%,var(--ink))}.lm .rep{min-height:44px;font-size:15.5px}
.bola{width:14px;height:14px;border-radius:50%;flex:none}.lin>.bola+span{flex:1}.simu{margin-top:24px}
.leg{list-style:none;margin:10px 0;padding:0;display:grid;gap:8px;font-size:16px}.leg li{display:flex;align-items:center;gap:10px}.leg .selo{min-width:112px;text-align:center}
.repq{display:grid;gap:3px;width:100%;padding:12px 16px;border:2px solid #C2410C;border-radius:12px;box-shadow:4px 4px 0 #FFC9AD;background:#fff;font-weight:700}.repq .gibi{font-size:24px}
.reperr{margin-top:14px;width:100%;max-width:340px}
@media (max-width:599px){.indo:not(.mini){grid-template-columns:1fr;justify-items:center;text-align:center;gap:10px}.indo:not(.mini) .med{width:210px}}
@media (max-width:350px){.indo{gap:12px;padding:12px}.indo h2{font-size:26px}.indo.mini b{font-size:21px}}`;
 document.head.append(st);
 rota();
})();
