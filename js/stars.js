/* Fond galaxie étoilée animée : Voie lactée, galaxie spirale, étoiles scintillantes, étoiles filantes */
(function(){
  const c=document.getElementById('cosmos');if(!c)return;
  const ctx=c.getContext('2d');
  const calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W,H,D,dpr,off,etoiles=[],filantes=[],gal=[],G={},angle=0;
  const rnd=(a,b)=>a+Math.random()*(b-a);
  const gauss=()=>(Math.random()+Math.random()+Math.random()-1.5)/1.5;

  /* Voie lactée : dessinée une seule fois dans un calque, puis animée doucement */
  function voieLactee(){
    D=Math.ceil(Math.hypot(W,H));off=document.createElement('canvas');off.width=off.height=D;
    const o=off.getContext('2d'),th=D*.15;
    o.translate(D/2,D/2);o.rotate(-.45);
    const cols=['110,140,255','70,160,255','170,130,255','255,230,190','80,225,235'];
    for(let i=0;i<30;i++){
      const x=rnd(-.5,.5)*D,y=gauss()*th*.7,r=th*rnd(.5,1.3),cl=cols[i%5],g=o.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'rgba('+cl+','+(i%5===3?.22:.24)+')');g.addColorStop(1,'rgba('+cl+',0)');
      o.fillStyle=g;o.fillRect(x-r,y-r,r*2,r*2);
    }
    const noy=o.createRadialGradient(0,0,0,0,0,th*1.6);
    noy.addColorStop(0,'rgba(255,230,190,.28)');noy.addColorStop(1,'rgba(255,230,190,0)');
    o.fillStyle=noy;o.fillRect(-th*2,-th*2,th*4,th*4);
    for(let i=0;i<9;i++){ /* nuages de poussière sombres */
      const x=rnd(-.4,.4)*D,y=gauss()*th*.4,r=th*rnd(.25,.5),g=o.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'rgba(10,35,100,.4)');g.addColorStop(1,'rgba(10,35,100,0)');
      o.fillStyle=g;o.fillRect(x-r,y-r,r*2,r*2);
    }
    const teintes=['#ffffff','#cfe0ff','#ffe9b8','#ffd0f0','#b9a8ff'];
    for(let i=0;i<D*5;i++){
      o.globalAlpha=rnd(.12,.8);o.fillStyle=teintes[i%5];
      const s=Math.random()<.06?2*dpr:dpr;o.fillRect(rnd(-.5,.5)*D,gauss()*th*.95,s,s);
    }
  }
  /* Galaxie spirale à deux bras */
  function galaxie(){
    G={x:W*(W>H?.8:.72),y:H*(W>H?.26:.2),R:Math.min(W,H)*.34};gal=[];
    for(let i=0;i<1800;i++){
      const t=Math.pow(Math.random(),.7),bras=i%2;
      gal.push({r:t*G.R,th:t*4.2+bras*Math.PI+(Math.random()-.5)*.7*(1-t*.5),z:(Math.random()-.5)*G.R*.05,t,s:rnd(.4,1.8)*dpr});
    }
  }
  function dessinGalaxie(){
    angle+=calme?0:.0012;
    ctx.save();ctx.translate(G.x,G.y);ctx.rotate(-.5);ctx.scale(1,.5);ctx.translate(-G.x,-G.y);
    const g=ctx.createRadialGradient(G.x,G.y,0,G.x,G.y,G.R*.55);
    g.addColorStop(0,'rgba(255,235,170,.7)');g.addColorStop(.4,'rgba(200,150,255,.25)');g.addColorStop(1,'rgba(120,150,255,0)');
    ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(G.x-G.R,G.y-G.R,G.R*2,G.R*2);
    for(const p of gal){
      const a=p.th+angle*(1.4-p.t),x=G.x+Math.cos(a)*p.r,y=G.y+Math.sin(a)*p.r+p.z;
      ctx.globalAlpha=.85*(1-p.t*.55);ctx.fillStyle=p.t<.25?'#fff0c4':p.t<.6?'#e0c0ff':'#8fb4ff';
      ctx.fillRect(x,y,p.s,p.s);
    }
    ctx.restore();
  }
  function init(){
    dpr=Math.min(devicePixelRatio||1,2);
    W=c.width=innerWidth*dpr;H=c.height=innerHeight*dpr;
    etoiles=Array.from({length:Math.round(W*H/7000)},()=>{
      const prof=Math.random();
      return{x:Math.random()*W,y:Math.random()*H,r:(prof*1.5+.3)*dpr,v:(prof*.2+.02)*dpr,p:Math.random()*6.28,f:rnd(.01,.04),
        col:['#fff','#cfe0ff','#ffe9a8','#ffd0f0'][Math.floor(Math.random()*4)],vive:prof>.93};
    });
    voieLactee();galaxie();
  }
  function filante(){filantes.push({x:Math.random()*W,y:Math.random()*H*.5,vx:-9-Math.random()*5,vy:5+Math.random()*3,vie:1})}
  function dessin(t){
    ctx.clearRect(0,0,W,H);ctx.globalAlpha=1;
    const tt=calme?0:t||0;
    ctx.save();ctx.translate(W/2+Math.sin(tt*.00004)*W*.02,H/2);ctx.rotate(Math.sin(tt*.00003)*.05);
    ctx.drawImage(off,-D/2,-D/2);ctx.restore();
    dessinGalaxie();
    for(const s of etoiles){
      s.p+=s.f;if(!calme){s.x-=s.v;if(s.x<0)s.x=W}
      const a=.4+.6*Math.abs(Math.sin(s.p));ctx.globalAlpha=a;ctx.fillStyle=s.col;
      ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,6.283);ctx.fill();
      if(s.vive){ctx.strokeStyle=s.col;ctx.lineWidth=dpr*.7;ctx.beginPath();
        ctx.moveTo(s.x-s.r*5*a,s.y);ctx.lineTo(s.x+s.r*5*a,s.y);ctx.moveTo(s.x,s.y-s.r*5*a);ctx.lineTo(s.x,s.y+s.r*5*a);ctx.stroke()}
    }
    for(const f of filantes){
      f.x+=f.vx;f.y+=f.vy;f.vie-=.015;ctx.globalAlpha=Math.max(f.vie,0);ctx.strokeStyle='#fff';ctx.lineWidth=2*dpr;
      ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(f.x-f.vx*6,f.y-f.vy*6);ctx.stroke();
    }
    filantes=filantes.filter(f=>f.vie>0);
    if(!calme&&Math.random()<.004)filante();
    requestAnimationFrame(dessin);
  }
  let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(init,150)});
  init();requestAnimationFrame(dessin);
})();
