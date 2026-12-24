let filtre='tous';
function rendre(){
  const sujets=[...new Set(OBJETS.flatMap(o=>o.sujets))];
  const f=$f('#filtres');
  f.innerHTML='';
  ['tous',...sujets].forEach(s=>{
    const b=document.createElement('button');b.textContent=s==='tous'?t('tous'):s;
    b.setAttribute('aria-pressed',filtre===s);b.onclick=()=>{filtre=s;rendre()};f.appendChild(b);
  });
  $f('#liste').innerHTML=OBJETS.filter(o=>filtre==='tous'||o.sujets.includes(filtre)).map(o=>{
    const d=dd(o);
    return '<article class="dossier"><div class="e" aria-hidden="true">'+ico(o.id)+'</div><div><h2>'+o.nom+'</h2>'+
     '<span class="etiq d">'+o.diff+'</span>'+o.sujets.map(s=>'<span class="etiq">'+s+'</span>').join('')+
     '<p>'+d.h+'</p><p class="statut">'+d.st+'</p><p>✔ '+d.ok+'</p></div></article>';
  }).join('');
}
function $f(s){return document.querySelector(s)}
document.addEventListener('DOMContentLoaded',rendre);
document.addEventListener('langue',rendre);
