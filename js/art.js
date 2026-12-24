/* Personnages en dessin animé (SVG) : planètes avec visage, astronaute, engins spatiaux */
let _n=0;
const ENC='#2a1a3a';
const S=(vb,x)=>`<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${x}</svg>`;
function face(cx,cy,k,cheek='#ff8fa8',bouche='#6b2a3a'){
  const e=x=>`<ellipse cx="${cx+x*k}" cy="${cy}" rx="${5.5*k}" ry="${6.5*k}" fill="#fff"/><circle cx="${cx+x*k+k}" cy="${cy+k}" r="${3.2*k}" fill="${ENC}"/><circle cx="${cx+x*k+2*k}" cy="${cy-.5*k}" r="${1.1*k}" fill="#fff"/>`;
  const j=x=>`<ellipse cx="${cx+x*k}" cy="${cy+9*k}" rx="${4.5*k}" ry="${3*k}" fill="${cheek}" opacity=".55"/>`;
  return `<g class="blink">${e(-10)}${e(10)}</g>${j(-17)}${j(17)}<path d="M${cx-6*k} ${cy+8*k}Q${cx} ${cy+15*k} ${cx+6*k} ${cy+8*k}" fill="none" stroke="${bouche}" stroke-width="${2*k}" stroke-linecap="round"/>`;
}
const disque=(c,extra='')=>`<circle cx="50" cy="50" r="38" fill="${c}"/>${extra}<ellipse cx="34" cy="30" rx="9" ry="5" fill="#fff" opacity=".25" transform="rotate(-35 34 30)"/>${face(50,52,1)}`;
const ART={
sun(){let r='';for(let i=0;i<12;i++)r+=`<polygon points="42,17 50,1 58,17" fill="#ffb800" transform="rotate(${i*30} 50 50)"/>`;
  return S('0 0 100 100',`<g class="tourne">${r}</g><circle cx="50" cy="50" r="34" fill="#ffd21f"/>${face(50,52,.95,'#ff7a5c')}`)},
mercury(){return S('0 0 100 100',disque('#a3a3b2','<circle cx="25" cy="62" r="5" fill="#8a8a99"/><circle cx="76" cy="38" r="4" fill="#8a8a99"/><circle cx="70" cy="74" r="3" fill="#8a8a99"/>'))},
venus(){return S('0 0 100 100',disque('#f2a548','<path d="M14 40Q50 28 86 42" stroke="#e08a2a" stroke-width="4" fill="none" opacity=".6"/><path d="M14 72Q50 84 86 70" stroke="#e08a2a" stroke-width="4" fill="none" opacity=".6"/>'))},
earth(){return S('0 0 100 100',disque('#3a86ea','<ellipse cx="30" cy="32" rx="11" ry="6" fill="#58c26a" transform="rotate(-25 30 32)"/><ellipse cx="72" cy="70" rx="8" ry="11" fill="#58c26a"/><ellipse cx="68" cy="28" rx="7" ry="4" fill="#58c26a"/><ellipse cx="24" cy="70" rx="6" ry="4" fill="#58c26a"/>'))},
moon(){return S('0 0 100 100',disque('#d3d6e2','<circle cx="26" cy="64" r="6" fill="#b4b8c8"/><circle cx="75" cy="34" r="5" fill="#b4b8c8"/><circle cx="72" cy="72" r="4" fill="#b4b8c8"/>'))},
mars(){return S('0 0 100 100',disque('#e8603f','<circle cx="27" cy="36" r="5" fill="#c9482a"/><circle cx="74" cy="70" r="6" fill="#c9482a"/><circle cx="24" cy="68" r="3" fill="#c9482a"/>'))},
jupiter(){const id='cj'+(_n++);
  return S('0 0 100 100',`<clipPath id="${id}"><circle cx="50" cy="50" r="38"/></clipPath><circle cx="50" cy="50" r="38" fill="#e0ab74"/><g clip-path="url(#${id})"><rect x="0" y="24" width="100" height="8" fill="#b97a4a"/><rect x="0" y="68" width="100" height="9" fill="#b97a4a"/><rect x="0" y="80" width="100" height="5" fill="#f0d1a3"/><ellipse cx="74" cy="74" rx="7" ry="4" fill="#c4452f"/></g>${face(50,50,1)}`)},
saturn(){return S('0 0 100 100',`<ellipse cx="50" cy="50" rx="48" ry="12" fill="none" stroke="#e8c27a" stroke-width="7" transform="rotate(-18 50 50)"/><circle cx="50" cy="50" r="30" fill="#f1cf8a"/><ellipse cx="38" cy="34" rx="7" ry="4" fill="#fff" opacity=".28" transform="rotate(-35 38 34)"/>${face(50,50,.8)}<path d="M2 50A48 12 0 0 0 98 50" fill="none" stroke="#e8c27a" stroke-width="7" transform="rotate(-18 50 50)"/>`)},
uranus(){const R='<ellipse cx="50" cy="50" rx="9" ry="47" fill="none" stroke="#c9f6f8" stroke-width="3.5" opacity=".75" transform="rotate(22 50 50)"/>';
  return S('0 0 100 100',R+disque('#7fe3e6','<path d="M16 66Q50 76 84 64" stroke="#5cc7cc" stroke-width="4" fill="none" opacity=".5"/>')+'<path d="M50 3A9 47 0 0 1 50 97" fill="none" stroke="#c9f6f8" stroke-width="3.5" opacity=".85" transform="rotate(22 50 50)"/>')},
neptune(){return S('0 0 100 100',disque('#4a78e0','<path d="M14 70Q50 82 86 68" stroke="#7ea0f2" stroke-width="5" fill="none" opacity=".7"/>'))},
astro(o){o=o||{};const k='a'+(_n++);
  const sph=(id,a,b,c)=>`<radialGradient id="${id}${k}" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="${a}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
  const u=id=>`url(#${id}${k})`;
  return S('0 0 100 130',`<defs>${sph('b','#ffffff','#e1e8f6','#a9b8d9')}${sph('v','#4a64e0','#1f2f85','#0b1242')}${sph('s',...(o.skin||['#ffe6c8','#f4b98a','#d58d5c']))}${sph('r','#ff9ab4','#ee4a7c','#b81f54')}${sph('y','#fff0a0','#ffd21f','#d89a00')}${sph('h',...(o.hair||['#d98c4a','#a8602e','#6e3a14']))}
  <radialGradient id="o${k}"><stop offset="0" stop-color="#000" stop-opacity=".4"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <linearGradient id="g${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
  <ellipse cx="50" cy="126" rx="30" ry="5" fill="${u('o')}"/>
  <rect x="35" y="102" width="13" height="19" rx="6" fill="${u('b')}"/><rect x="52" y="102" width="13" height="19" rx="6" fill="${u('b')}"/>
  <rect x="32" y="116" width="18" height="10" rx="5" fill="${u('r')}"/><rect x="50" y="116" width="18" height="10" rx="5" fill="${u('r')}"/>
  <rect x="19" y="70" width="14" height="31" rx="7" fill="${u('b')}"/><circle cx="26" cy="103" r="7.5" fill="${u('y')}"/>
  <rect x="29" y="64" width="42" height="46" rx="17" fill="${u('b')}"/>
  <rect x="29" y="96" width="42" height="5" fill="#9fb0d6" opacity=".5"/>
  <rect x="40" y="78" width="20" height="14" rx="5" fill="#c9d4ee" stroke="#aab9da"/><circle cx="46" cy="85" r="3.6" fill="${u('r')}"/><circle cx="55" cy="85" r="3.6" fill="${u('v')}"/>
  <ellipse cx="39" cy="74" rx="7" ry="4" fill="#fff" opacity=".6" transform="rotate(-25 39 74)"/>
  <g class="salue"><rect x="66" y="70" width="14" height="31" rx="7" fill="${u('b')}"/><circle cx="73" cy="103" r="7.5" fill="${u('y')}"/></g>
  <ellipse cx="50" cy="72" rx="17" ry="5" fill="#aebbd8"/>
  <circle cx="14" cy="42" r="5.5" fill="${u('b')}" stroke="#b9c6e6"/><circle cx="86" cy="42" r="5.5" fill="${u('b')}" stroke="#b9c6e6"/>
  <circle cx="50" cy="40" r="35" fill="${u('b')}" stroke="#b9c6e6" stroke-width="1.5"/>
  <ellipse cx="50" cy="42" rx="28" ry="26" fill="${u('v')}"/>
  <ellipse cx="50" cy="46" rx="21" ry="19.5" fill="${u('s')}"/>
  <path d="M29 42Q31 23 50 22Q69 23 71 42Q61 31 50 34Q39 31 29 42Z" fill="${u('h')}"/>
  ${o.boucles?[[33,31],[40,25],[50,22.5],[60,25],[67,31]].map(c=>`<circle cx="${c[0]}" cy="${c[1]}" r="6" fill="${u('h')}"/>`).join(''):''}
  ${face(50,48,.62,o.cheek,o.bouche)}
  <ellipse cx="50" cy="42" rx="28" ry="26" fill="${u('g')}"/>
  <path d="M27 36Q33 19 52 17" stroke="#fff" stroke-opacity=".55" stroke-width="3.5" stroke-linecap="round" fill="none"/>
  <ellipse cx="35" cy="17" rx="9" ry="4.5" fill="#fff" opacity=".7" transform="rotate(-30 35 17)"/>`)},
astroNoir(){return ART.astro({skin:['#b97a4c','#8a5230','#55301a'],hair:['#4a3a32','#241812','#0c0705'],boucles:1,cheek:'#e8765f',bouche:'#ffc2b4'})},
lrv(){return S('0 0 100 100',`<path d="M82 52V28" stroke="#8a90a8" stroke-width="3"/><path d="M64 26Q82 8 98 26Z" fill="#eef1f8" stroke="#c5cbdc" stroke-width="2"/><rect x="26" y="34" width="12" height="14" rx="4" fill="#9aa3c2"/><rect x="46" y="34" width="12" height="14" rx="4" fill="#9aa3c2"/><rect x="8" y="46" width="84" height="24" rx="9" fill="#e6c25e"/>${face(50,58,.6,'#ff7a5c')}<g fill="#3a3f55" stroke="#c5cbdc" stroke-width="2" stroke-dasharray="3 2"><circle cx="20" cy="76" r="10"/><circle cx="40" cy="76" r="10"/><circle cx="62" cy="76" r="10"/><circle cx="82" cy="76" r="10"/></g>`)},
mer(){const i=x=>x.replace(/^<svg[^>]*>|<\/svg>$/g,'');
  return S('0 0 100 100',`<svg x="-6" y="16" width="60" height="60" viewBox="0 0 100 100">${i(ART.rover('#dfe2ee'))}</svg><svg x="46" y="16" width="60" height="60" viewBox="0 0 100 100">${i(ART.rover('#e8b85c'))}</svg>`)},
eagle(){return S('0 0 100 100',`<path d="M32 70L16 92M68 70L84 92M50 74V92" stroke="#9aa0b4" stroke-width="4" stroke-linecap="round"/><ellipse cx="14" cy="93" rx="9" ry="3" fill="#7a8098"/><ellipse cx="86" cy="93" rx="9" ry="3" fill="#7a8098"/><ellipse cx="50" cy="93" rx="9" ry="3" fill="#7a8098"/><rect x="24" y="60" width="52" height="14" rx="5" fill="#c9ced9"/><rect x="28" y="26" width="44" height="36" rx="12" fill="#eab947"/>${face(50,42,.62,'#ff7a5c')}<rect x="44" y="14" width="12" height="12" rx="4" fill="#d29a2a"/>`)},
ingenuity(){return S('0 0 100 100',`<ellipse class="helice" cx="50" cy="18" rx="46" ry="3.5" fill="#4a4f66"/><rect x="48" y="18" width="4" height="12" fill="#6b7088"/><rect x="38" y="8" width="24" height="6" rx="2" fill="#2f55c9"/><path d="M38 66L30 88M62 66L70 88" stroke="#6b7088" stroke-width="3.5" stroke-linecap="round"/><rect x="34" y="30" width="32" height="36" rx="10" fill="#eef1f8" stroke="#c5cbdc" stroke-width="2"/>${face(50,46,.55)}`)},
rover(c){return S('0 0 100 100',`<rect x="62" y="14" width="4" height="26" fill="#8a90a8"/><rect x="56" y="6" width="16" height="12" rx="4" fill="#eef1f8"/><circle cx="64" cy="12" r="3" fill="${ENC}"/><polygon points="14,40 40,32 86,32 86,38 14,46" fill="#2a3f9a"/><rect x="14" y="42" width="72" height="26" rx="8" fill="${c}"/>${face(50,54,.62,'#ff7a5c')}<g fill="#3a3f55" stroke="#c5cbdc" stroke-width="2"><circle cx="24" cy="78" r="9"/><circle cx="50" cy="78" r="9"/><circle cx="76" cy="78" r="9"/></g>`)},
sojourner(){return ART.rover('#dfe2ee')},
opportunity(){return ART.rover('#e8b85c')},
voyager1(){return S('0 0 100 100',`<path d="M50 62L88 92" stroke="#8a90a8" stroke-width="3"/><rect x="82" y="86" width="14" height="8" rx="2" fill="#6b7088"/><circle cx="50" cy="36" r="32" fill="#eef1f8" stroke="#c5cbdc" stroke-width="3"/><circle cx="50" cy="36" r="22" fill="#d7dcec"/>${face(50,36,.7)}<rect x="40" y="64" width="20" height="18" rx="4" fill="#eab947"/><path d="M40 72L12 78" stroke="#8a90a8" stroke-width="3"/><circle cx="10" cy="79" r="4" fill="#ff5c8a"/>`)},
rocket(){return S('0 0 60 100',`<path class="flamme" d="M22 76Q30 100 38 76Z" fill="#ffb800"/><path d="M14 56L2 78L18 70ZM46 56L58 78L42 70Z" fill="#ff5c8a"/><path d="M30 2Q50 22 46 74H14Q10 22 30 2Z" fill="#fff" stroke="#cfd8ee" stroke-width="2"/><path d="M30 2Q42 12 44 28H16Q18 12 30 2Z" fill="#ff5c8a"/><circle cx="30" cy="44" r="8" fill="#4a8cff" stroke="#cfd8ee" stroke-width="2"/>`)}
};
const art=k=>(ART[k]||ART.moon)();
/* 2.5D : relief (lumière spéculaire sur les bords), épaisseur (ombres décalées) et légère perspective */
function d25(svg,gy){const k='f'+(_n++),v=svg.match(/viewBox="0 0 (\d+) (\d+)"/)||[0,100,100],W=+v[1],H=+v[2];
  const f=`<defs><filter id="${k}" x="-12%" y="-12%" width="128%" height="140%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="3" result="bl"/><feDiffuseLighting in="bl" surfaceScale="7" diffuseConstant="1.25" lighting-color="#fff" result="df"><feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting><feSpecularLighting in="bl" surfaceScale="7" specularConstant=".9" specularExponent="25" lighting-color="#fff" result="sp"><feDistantLight azimuth="235" elevation="50"/></feSpecularLighting><feComposite in="df" in2="SourceGraphic" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="sh"/><feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/><feComposite in="sh" in2="sp2" operator="arithmetic" k1="0" k2="1" k3=".65" k4="0" result="lit"/><feDropShadow in="lit" dx="1.5" dy="3" stdDeviation="2" flood-color="#10081f" flood-opacity=".5"/></filter></defs>`;
  const ombre=`<ellipse cx="${W/2}" cy="${gy||H-4}" rx="${W*.36}" ry="${Math.max(H*.045,2)}" fill="#000" opacity=".3"/>`;
  return svg.replace(/^<svg /,'<svg class="d25" ').replace(/(<svg[^>]*>)([\s\S]*)(<\/svg>)$/,(m,x,y,z)=>x+f+ombre+'<g filter="url(#'+k+')">'+y+'</g>'+z)}
/* Artefacts : images SVG souriantes (images/artefacts) et leurs petits amis (images/amis) */
const IMG=src=>'<img class="art-img d25" src="'+src+'" alt="" draggable="false">';
const ico=id=>IMG('images/artefacts/'+id+'.svg');
const ami=k=>IMG('images/amis/'+k+'.svg');
ART.voyager1=()=>ico('voyager1');
/* inclinaison 3D des astronautes qui suit la souris / le doigt */
addEventListener('pointermove',e=>{
  const rx=((e.clientY/innerHeight)-.5)*-22,ry=((e.clientX/innerWidth)-.5)*30;
  document.querySelectorAll('[data-art^=astro]').forEach(a=>{a.style.setProperty('--rx',rx+'deg');a.style.setProperty('--ry',ry+'deg')});
});
document.addEventListener('DOMContentLoaded',()=>document.querySelectorAll('[data-art]').forEach(e=>e.innerHTML=art(e.dataset.art)));

/* ===== Style « carte à collectionner » : modules dessinés avec contour, amis, médaillons ===== */
const inner=x=>x.replace(/^<svg[^>]*>|<\/svg>$/g,'');
const CT='#4a3626';
ART.eagle=()=>S('0 0 100 100',`<g stroke="${CT}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
<path d="M30 66L12 92M70 66L88 92M42 72L38 93M58 72L62 93" fill="none" stroke-width="6"/>
<path d="M30 66L12 92M70 66L88 92M42 72L38 93M58 72L62 93" fill="none" stroke="#e0a030" stroke-width="3.2"/>
<ellipse cx="12" cy="93" rx="8" ry="2.6" fill="#d9dbe6"/><ellipse cx="88" cy="93" rx="8" ry="2.6" fill="#d9dbe6"/><ellipse cx="38" cy="94" rx="6" ry="2.2" fill="#d9dbe6"/><ellipse cx="62" cy="94" rx="6" ry="2.2" fill="#d9dbe6"/>
<rect x="24" y="58" width="52" height="16" rx="3" fill="#e8962c"/>
<polygon points="30,58 25,42 36,25 64,25 75,42 70,58" fill="#c4c8d4"/><path d="M36 25L40 58M64 25L60 58" stroke-width=".8" fill="none"/>
<path d="M38 38L47 32L47 42Z" fill="#2b2f4a"/><path d="M62 38L53 32L53 42Z" fill="#2b2f4a"/>
<circle cx="50" cy="16" r="6" fill="#e3e6f0"/><path d="M50 22V25" fill="none"/></g>${face(50,66,.42,'#ff7a5c')}`);
const lrv=v=>{const c={15:'#e08a3c',16:'#8f9bb8',17:'#d9533c'}[v];
 return S('0 0 100 100',`<g stroke="${CT}" stroke-width="1.6" stroke-linejoin="round"><path d="M82 50V30" fill="none" stroke-width="2.5"/><path d="M68 29Q82 12 96 29Z" fill="#eef1f8"/>
<rect x="13" y="28" width="5" height="18" fill="#6b7088"/><rect x="6" y="20" width="19" height="12" rx="3" fill="#d9dce8"/><circle cx="15" cy="26" r="3.5" fill="#2a2a3a"/>
<rect x="30" y="34" width="12" height="14" rx="3" fill="#9aa3c2"/><rect x="48" y="34" width="12" height="14" rx="3" fill="#9aa3c2"/>
<rect x="10" y="46" width="82" height="22" rx="8" fill="${c}"/>
<g fill="#3a3f55" stroke="#c5cbdc" stroke-dasharray="3 2"><circle cx="20" cy="76" r="10"/><circle cx="40" cy="76" r="10"/><circle cx="62" cy="76" r="10"/><circle cx="82" cy="76" r="10"/></g></g>${face(50,57,.55,'#ff7a5c')}`)};
ART.apollo15=()=>lrv(15);ART.apollo16=()=>lrv(16);ART.apollo17=()=>lrv(17);
ART.spirit=()=>ART.rover('#f0a070');
ART.ruban=()=>S('0 0 60 80',`<path d="M16 46L6 78L20 70L28 80L34 50Z" fill="#d6334a"/><path d="M44 46L54 78L40 70L32 80L26 50Z" fill="#b8243a"/><circle cx="30" cy="30" r="26" fill="#f2c23a" stroke="#a87a10" stroke-width="2"/><circle cx="30" cy="30" r="19" fill="#4a78e0"/><polygon fill="#ffe680" points="${[0,1,2,3,4,5,6,7,8,9].map(i=>{const r=i%2?5:12,a=-Math.PI/2+i*Math.PI/5;return (30+r*Math.cos(a)).toFixed(1)+','+(30+r*Math.sin(a)).toFixed(1)}).join(' ')}"/>`);
const bx=(fill,x='',fy=33)=>S('0 0 60 60',`<rect x="8" y="14" width="44" height="38" rx="9" fill="${fill}" stroke="${CT}" stroke-width="1.6"/>${x}${face(30,fy,.55)}`);
const EX={
 flag:()=>S('0 0 50 100',`<rect x="6" y="6" width="3" height="94" fill="#c9ccd8"/><rect x="9" y="8" width="38" height="26" fill="#fff" stroke="${CT}"/><g fill="#d6334a"><rect x="9" y="12" width="38" height="3"/><rect x="9" y="19" width="38" height="3"/><rect x="9" y="26" width="38" height="3"/></g><rect x="9" y="8" width="16" height="14" fill="#2b4aa8"/>`),
 seismo:()=>bx('#eef0f6'),
 reflector:()=>S('0 0 60 60',`<circle cx="30" cy="32" r="27" fill="#ffe680" opacity=".4"/><path d="M6 52L30 8L54 52Z" fill="#fff4b0" stroke="${CT}" stroke-width="1.6" stroke-linejoin="round"/>${face(30,38,.5)}`),
 camera:()=>bx('#cfd3e2','<circle cx="46" cy="22" r="7" fill="#2a2a3a" stroke="#4a3626"/>'),
 photo:()=>S('0 0 60 60',`<rect x="8" y="8" width="44" height="44" rx="4" fill="#f6d28a" stroke="${CT}" stroke-width="1.6"/><rect x="13" y="13" width="34" height="34" fill="#cfe3ff"/><circle cx="22" cy="28" r="5" fill="#ffd3a8"/><circle cx="38" cy="28" r="5" fill="#ffd3a8"/><rect x="18" y="33" width="9" height="12" rx="3" fill="#e0556a"/><rect x="34" y="33" width="9" height="12" rx="3" fill="#4a78e0"/>`),
 plaque:()=>S('0 0 60 60',`<rect x="6" y="10" width="48" height="42" rx="6" fill="#e6c25e" stroke="${CT}" stroke-width="1.6"/><path d="M14 40H46M14 46H46" stroke="#8a6a1e" stroke-width="2"/>${face(30,24,.5)}`),
 lander:()=>S('0 0 60 60',`<path d="M4 52L30 6L56 52Z" fill="#d9dce8" stroke="${CT}" stroke-width="1.6" stroke-linejoin="round"/>${face(30,36,.5)}`),
 solar:()=>bx('#2f55c9','<path d="M8 28H52M8 40H52M22 14V52M38 14V52" stroke="#9db6f0" stroke-width=".8"/>'),
 rock:()=>S('0 0 60 60',`<path d="M6 50Q4 24 22 14Q44 8 54 30Q58 48 44 52Z" fill="#a39690" stroke="${CT}" stroke-width="1.6"/>${face(30,34,.5)}`),
 disc:()=>S('0 0 60 60',`<circle cx="30" cy="30" r="27" fill="#e6b830" stroke="${CT}" stroke-width="1.6"/><circle cx="30" cy="30" r="21" fill="none" stroke="#b8860b"/><circle cx="30" cy="30" r="15" fill="none" stroke="#b8860b"/>${face(30,30,.5)}`),
 rover:()=>ART.sojourner()
};
/* médaillon rond « Découverte … » façon carte à collectionner */
function medaille(o,tx,vide){const k='md'+(_n++);
 const dots=Array.from({length:20},(_,i)=>`<circle cx="${(60+54*Math.cos(i*Math.PI/10)).toFixed(1)}" cy="${(68+54*Math.sin(i*Math.PI/10)).toFixed(1)}" r="7" fill="${o.col}"/>`).join('');
 const star=[0,1,2,3,4,5,6,7,8,9].map(i=>{const r=i%2?4.5:10,a=-Math.PI/2+i*Math.PI/5;return (60+r*Math.cos(a)).toFixed(1)+','+(11+r*Math.sin(a)).toFixed(1)}).join(' ');
 const cont=vide?'<text x="60" y="84" font-size="44" font-weight="700" fill="#fff" text-anchor="middle" opacity=".8">?</text>':`<path id="${k}" d="M20 68A40 40 0 0 1 100 68" fill="none"/><text font-size="6.6" font-weight="700" fill="#fff" text-anchor="middle" letter-spacing=".3"><textPath href="#${k}" startOffset="50%">${tx}</textPath></text><image href="images/artefacts/${o.id}.svg" x="34" y="38" width="52" height="52"/><text x="60" y="99" font-size="9" font-weight="700" fill="#fff" text-anchor="middle">${o.court}</text><text x="60" y="108" font-size="8" fill="#cfe0ff" text-anchor="middle">${o.an}</text>`;
 return S('0 0 120 130',`${dots}<circle cx="60" cy="68" r="54" fill="${o.col}"/><circle cx="60" cy="68" r="43" fill="#16224f" stroke="#fff" stroke-width="2"/>${cont}<polygon points="${star}" fill="#ffd23a" stroke="#a87a10" stroke-width="1.5"/>`)}
