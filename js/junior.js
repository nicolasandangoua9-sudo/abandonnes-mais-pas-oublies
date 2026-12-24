const $=s=>document.querySelector(s);
let courant=null,corpsActif=null,gagnes=new Set(JSON.parse(localStorage.getItem('gagnes')||'[]').filter(i=>OBJETS.some(o=>o.id===i)));
const log=(h,bd)=>{const b=document.createElement('div');b.className='bulle'+(bd?' bd':'');b.innerHTML=h;$('#fil').prepend(b)};
const ouv=i=>$(i).classList.add('ouvert'),fer=i=>$(i).classList.remove('ouvert');
const marquer=()=>document.querySelectorAll('.balise[data-corps]').forEach(b=>b.classList.toggle('ok',OBJETS.filter(o=>o.lieu===b.dataset.corps).every(o=>gagnes.has(o.id))));
const tous=()=>OBJETS.every(o=>gagnes.has(o.id));
/* Le voyage animé */
function voler(cible,fin){
  const sc=$('#scene').getBoundingClientRect(),de=$('#terre').getBoundingClientRect(),f=$('#fusee'),a=cible.getBoundingClientRect();
  f.hidden=false;f.style.transition='none';
  f.style.left=(de.left+de.width/2-sc.left)+'px';f.style.top=(de.top+de.height/2-sc.top)+'px';
  f.getBoundingClientRect();f.style.transition='';
  f.style.left=(a.left+a.width/2-sc.left)+'px';f.style.top=(a.top+a.height/2-sc.top)+'px';
  f.style.transform='translate(-50%,-50%) rotate('+(Math.atan2((a.top+a.height/2)-(de.top+de.height/2),(a.left+a.width/2)-(de.left+de.width/2))*180/Math.PI+90)+'deg)';
  bip(440,.3);setTimeout(()=>{f.hidden=true;fin()},950);
}
/* L'astre choisi grandit de 40 % */
function agrandir(c){
  document.querySelectorAll('[data-w0]').forEach(e=>{e.style.width=e.dataset.w0;if(e.dataset.h0)e.style.height=e.dataset.h0});
  ({lune:['#lune','.balise[data-corps=lune]'],mars:['#mars','.balise[data-corps=mars]'],lointain:['.balise[data-corps=lointain]']}[c]||[]).forEach(s=>{
    const e=$(s);if(!e)return;
    if(!e.dataset.w0){e.dataset.w0=e.style.width||getComputedStyle(e).width;if(e.classList.contains('balise'))e.dataset.h0=e.style.height||getComputedStyle(e).height}
    const f=v=>v.replace(/[\d.]+/,m=>m*1.4);
    e.style.width=f(e.dataset.w0);if(e.dataset.h0)e.style.height=f(e.dataset.h0);
  });
}
/* Les missions d'un astre s'affichent dans le journal de bord, avec leur image */
const fmt=s=>{const f=v=>Math.abs(v).toFixed(2).replace('.',LANG==='en'?'.':',');return f(s.lat)+'°'+(s.lat>=0?'N':'S')+' '+f(s.lon)+'°'+(s.lon>=0?'E':LANG==='en'?'W':'O')};
function listeMissions(c){
  corpsActif=c;$('.guide').hidden=true;agrandir(c);
  const ms=OBJETS.filter(o=>o.lieu===c),k=CORPS[c];
  $('#fil').innerHTML='<h3 class="mt">'+(k?k.icone+' ':'🌌 ')+t('c_'+c)+'</h3><p class="mt2">'+t('choix')+'</p>'+ms.map(o=>{
    const s=k&&k.sites.find(s=>s.id===o.id),w=gagnes.has(o.id);
    return '<div class="mission'+(w?' ok':'')+'"><button class="mi" data-m="'+o.id+'"><span class="mimg">'+ico(o.id)+'</span><span><strong>'+o.nom+'</strong><small>'+o.an+(s?' · '+s.l+' · '+fmt(s):'')+'</small></span>'+(w?'<b class="v">✔</b>':'')+'</button>'+(k?'<button class="pin" data-p="'+c+'" title="'+t('voir')+'" aria-label="'+t('voir')+'">📍</button>':'')+'</div>'}).join('');
  $('#fil').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{bip(880);diapo(OBJETS.find(o=>o.id===b.dataset.m),0)});
  $('#fil').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>ouvrirCarte(b.dataset.p));
}
/* Les 4 diapositives d'une mission : 1-2 bande dessinée, 3 quiz, 4 carte inventaire */
function diapo(o,n){
  courant=o;const d=dd(o),m=$('#mHisto'),bx=$('#histoBoite'),main=ico(o.id),ex=(o.ex||[]).map(k=>ami(k));
  m.className='modal leger '+o.lieu;bx.className='boite diapos';
  const A=(s,w)=>s?'<span style="width:'+w+'%">'+s+'</span>':'';
  const vig=(txt,arts)=>'<div class="vig '+o.lieu+'"><div class="bul">'+txt+'</div><div class="arts">'+arts.join('')+'</div></div>';
  const cd=(titre,corps)=>'<div class="carteD"><h3>'+titre+' - '+o.nom+' ('+o.an+')</h3>'+corps+'</div>';
  const nav='<div class="nav"><button class="btn-jaune" id="suite">'+t('suite')+' ▶</button></div>';
  let c;
  if(n===0)c=cd(t('journal'),'<div class="deux">'+vig(d.s[0],[A(main,50)])+vig(d.s[1],[A(main,50),A(ex[0],18)])+'</div>')+nav;
  else if(n===1)c=cd(t('journal'),'<div class="deux">'+vig(d.s[2],[A(main,42),A(ex[0],17),A(ex[1],17)])+vig(d.s[3],ex.map(e=>A(e,ex.length>2?26:36)))+'</div>')+nav;
  else if(n===2){
    const ch=[{t:d.ok,v:1},{t:d.ko,v:0}].sort(()=>Math.random()-.5);
    c=cd(t('quizT'),'<p class="q"><b class="qm2">?</b> « '+d.q+' »</p><div class="rep">'+ch.map(x=>'<button class="btn-violet" data-v="'+x.v+'">'+x.t+'</button>').join('')+'</div><div id="ret"></div><span class="penseur">'+art('astro')+'</span>');
  }else c=cd(t('carteInv'),'<div class="vig large '+o.lieu+'"><span class="ciel">'+(o.lieu==='lune'?art('earth'):o.lieu==='mars'?art('sun'):'')+'</span><div class="arts">'+A(main,36)+'</div></div><p class="mot">'+d.fin+'</p><span class="rub">'+art('ruban')+'</span>')+'<div class="nav"><button class="btn-vert" id="cc">'+t('cartes')+'</button><button class="btn-jaune" id="fm">'+t('fermer')+'</button></div>';
  bx.innerHTML='<button class="x" id="fx" aria-label="'+t('fermer')+'">✕</button><h1 class="jai">'+t('j_'+o.lieu)+'</h1>'+c+'<div class="pts">'+[0,1,2,3].map(i=>i===n?'●':'○').join(' ')+'</div>';
  ouv('#mHisto');
  const fin=()=>{fer('#mHisto');if(n===3&&tous())finale()};
  $('#fx').onclick=fin;
  if($('#suite'))$('#suite').onclick=()=>diapo(o,n+1);
  if(n===3){$('#fm').onclick=fin;$('#cc').onclick=()=>{fer('#mHisto');cartes(o.lieu)}}
  if(n===2)bx.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{
    const bon=b.dataset.v==='1';
    bx.querySelectorAll('[data-v]').forEach(x=>{x.disabled=true;x.className=x.dataset.v==='1'?'btn-vert':'btn-rose'});
    bip(bon?988:220,.25);
    if(bon){
      gagnes.add(o.id);localStorage.setItem('gagnes',JSON.stringify([...gagnes]));marquer();if(corpsActif)listeMissions(corpsActif);
      $('#ret').innerHTML='<p class="retour ok">🎉 '+t('bravo')+' <small>('+t('badge')+')</small></p><button class="btn-jaune" id="s2">'+t('suite')+' ▶</button>';
      $('#s2').onclick=()=>diapo(o,3);
    }else{
      $('#ret').innerHTML='<p class="retour">🤔 '+t('rate')+' '+t('bonne')+' '+d.ok+'</p><button class="btn-vert" id="again">'+t('retry')+'</button>';
      $('#again').onclick=()=>diapo(o,2);
    }
  });
}
/* Collection de cartes : tableau d'honneur */
function carte3(o,i){
  if(!gagnes.has(o.id))return '<div class="carte3 lock"><div class="med">'+medaille(o,'',1)+'</div><div class="cd"><h4>???</h4><p>🔒</p></div></div>';
  const tx=t('dl_'+o.lieu);
  return '<div class="carte3 '+o.lieu+'"><div class="med">'+medaille(o,tx)+'</div><div class="cd"><h4>'+t('mission')+' '+o.court+'</h4><span class="cart">'+ico(o.id)+'</span><p>'+tx+'<br>'+o.court+' - '+o.an+'</p></div>'+(i%2?'<i class="burst">✔</i>':'')+'<i class="ok1">✔</i></div>';
}
function cartes(c){
  c=c||corpsActif||'tous';const ms=c==='tous'?OBJETS:OBJETS.filter(o=>o.lieu===c),n=ms.filter(o=>gagnes.has(o.id)).length,ok=n===ms.length;
  const felic=ok?t(c==='tous'?'felic_tous':'felic_'+c):n+' / '+ms.length+' '+t('prog');
  const bx=$('#cartesBoite');bx.className='boite larg2';
  bx.innerHTML='<div class="tableau"><h2>'+t('coll_titre')+'</h2><p class="felic">'+felic+'</p><div class="cadre"><span class="ruban">'+t(ok?'ruban_ok':'ruban')+'</span><div class="g2">'+ms.map(carte3).join('')+'</div></div>'+(c!=='tous'?'<button class="depliant" id="depl">'+t('depliant')+'</button>':'')+'<div><button class="btn-jaune" id="fermC">'+t('fermer')+'</button></div></div>';
  ouv('#mCartes');$('#fermC').onclick=()=>fer('#mCartes');
  if($('#depl'))$('#depl').onclick=()=>cartes('tous');
}
/* Gros plan : carte de la Lune ou de Mars, sentinelles aux coordonnées exactes */
function ouvrirCarte(c){
  const k=CORPS[c],W=k.lon[1]-k.lon[0],H=k.lat[1]-k.lat[0];
  const P=(la,lo)=>({x:(lo-k.lon[0])/W*100,y:(k.lat[1]-la)/H*100});
  const tr=k.traits.map(r=>{const q=P(r[1],r[2]);return '<i class="trait" style="left:'+q.x+'%;top:'+q.y+'%;width:'+r[3]*2/W*100+'%;height:'+r[4]*2/H*100+'%;background:'+r[5]+'"></i>'}).join('');
  const st=k.sites.map((s,n)=>{const q=P(s.lat,s.lon);return '<button class="balise mini'+(gagnes.has(s.id)?' ok':'')+'" data-s="'+n+'" style="left:'+q.x+'%;top:'+q.y+'%" aria-label="'+s.n+'"></button><em class="coord" style="left:'+q.x+'%;top:'+q.y+'%">'+s.n+'</em>'}).join('');
  $('#carteBoite').className='boite carte';
  $('#carteBoite').innerHTML='<h2>'+k.icone+' '+t('c_'+c)+'</h2><p>'+t('sites')+'</p><div class="plan" style="aspect-ratio:'+W+'/'+H+';width:min(100%,'+(48*W/H)+'vh);background:'+k.fond+';--gx:'+15/W*100+'%;--gy:'+15/H*100+'%"><div class="traits">'+tr+'</div>'+st+'</div><p class="retour" id="ci">&nbsp;</p><button class="btn-jaune" id="fermM">'+t('fermer')+'</button>';
  ouv('#mCarte');
  $('#carteBoite').querySelectorAll('[data-s]').forEach(b=>{const s=k.sites[b.dataset.s],info=()=>$('#ci').textContent=s.n+' — '+s.l+' ('+fmt(s)+')';
    b.onmouseenter=b.onfocus=info;
    b.onclick=()=>{fer('#mCarte');bip(880);diapo(OBJETS.find(o=>o.id===s.id),0)}});
  $('#fermM').onclick=()=>fer('#mCarte');
}
/* Récompense finale : mascotte et feux d'artifice */
function finale(){
  $('#finBoite').innerHTML='<canvas class="feux"></canvas><div class="gros-astro" data-art="astro">'+art('astro')+'</div><h2>🏆</h2><p class="retour">'+t('fin')+'</p><button class="btn-jaune" id="fermF">'+t('fermer')+'</button>';
  ouv('#mFin');bip(1200,.4);$('#fermF').onclick=()=>fer('#mFin');
  const cv=$('#finBoite .feux'),x=cv.getContext('2d');let P=[],n=0;cv.width=cv.offsetWidth;cv.height=cv.offsetHeight;
  (function f(){
    if(!cv.offsetParent)return;x.clearRect(0,0,cv.width,cv.height);
    if(n++%25===0){const cx=Math.random()*cv.width,cy=Math.random()*cv.height*.6,h=Math.random()*360;for(let i=0;i<40;i++){const a=i/40*6.28,v=Math.random()*3+1;P.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,h})}}
    P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.03;p.l-=.012;x.globalAlpha=Math.max(p.l,0);x.fillStyle='hsl('+p.h+',100%,65%)';x.fillRect(p.x,p.y,3,3)});
    P=P.filter(p=>p.l>0);requestAnimationFrame(f);
  })();
}
document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('.balise[data-corps]').forEach(b=>b.onclick=()=>voler(b,()=>{bip(880);listeMissions(b.dataset.corps)}));
  $('#bQuiz').onclick=()=>courant?diapo(courant,2):log(t('premier'));
  $('#bCartes').onclick=()=>cartes();marquer();
  document.addEventListener('langue',()=>corpsActif&&listeMissions(corpsActif));
  addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.modal').forEach(m=>m.classList.remove('ouvert'))});
});

/* Introduction d'IVORA : l'audio se lance quand on arrive par « C'est parti ! », puis l'astronaute s'efface doucement */
function introIvora(){
  const g=$('.guide');if(!g)return;
  const q=new URLSearchParams(location.search);
  if(q.get('intro')!=='1')return;
  try{history.replaceState(null,'',location.pathname)}catch(e){}
  let fini=false;
  const effacer=()=>{if(fini)return;fini=true;g.classList.add('efface');setTimeout(()=>{g.hidden=true},2600)};
  if(!SON){setTimeout(effacer,8500);return}
  const a=new Audio('audio/intro.mp4');a.preload='auto';
  a.addEventListener('ended',effacer);
  a.addEventListener('error',()=>setTimeout(effacer,8500));
  a.play().catch(()=>{
    /* le navigateur bloque le son tant qu'on n'a pas touché la page : on attend le premier clic / toucher */
    const go=()=>{removeEventListener('pointerdown',go);removeEventListener('keydown',go);a.play().catch(()=>setTimeout(effacer,8500))};
    addEventListener('pointerdown',go);addEventListener('keydown',go);
  });
}
document.addEventListener('DOMContentLoaded',introIvora);
