/* ---------- Level 4: Kart-Rennen der Kollegen nach Lehmbach ---------- */
const KPY=440,KHW=170,KSEG=4200,KSEGS=3;
const RIV=[['Enzo','#d94a3a','#3b2a1e'],['Janosch','#3aa655','#c9772f']];
const ITEMN={turbo:'Turbo',schlamm:'Schlamm',ring:'Ring',ente:'Ente'};
function kc(s){return 480+120*Math.sin(s/620)+60*Math.sin(s/250+1)}
function ksy(s){return KPY-(s-G.k.dist)}
function drawKart(x,y,col,hair,o={}){
  ctx.save();ctx.translate(x,y);ctx.rotate(o.rot||0);
  ctx.fillStyle='#0005';rr(-18,-24,40,54,10);ctx.fill();
  ctx.fillStyle='#1b1b1b';ctx.fillRect(-24,-22,9,15);ctx.fillRect(15,-22,9,15);ctx.fillRect(-25,10,10,17);ctx.fillRect(15,10,10,17);
  ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(-10,-30);ctx.lineTo(10,-30);ctx.lineTo(17,-8);ctx.lineTo(17,24);ctx.lineTo(-17,24);ctx.lineTo(-17,-8);ctx.closePath();ctx.fill();
  ctx.fillStyle='#ffffff55';ctx.fillRect(-10,-28,20,5);
  ctx.fillStyle='#2b2b2b';ctx.fillRect(-15,22,30,6);
  ctx.fillStyle=o.blau||'#555';ctx.beginPath();ctx.ellipse(0,8,13,9,0,0,7);ctx.fill();
  ctx.fillStyle='#f1c9a5';ctx.beginPath();ctx.arc(0,4,8,0,7);ctx.fill();
  ctx.fillStyle=hair;ctx.beginPath();ctx.arc(0,6,8,Math.PI*1.05,Math.PI*1.95+Math.PI);ctx.fill();
  if(o.siren){ctx.fillStyle=Math.sin(tclock*12)>0?'#3a7bff':'#ff3b30';ctx.fillRect(-12,24,8,5);ctx.fillStyle=Math.sin(tclock*12)>0?'#ff3b30':'#3a7bff';ctx.fillRect(4,24,8,5)}
  if(o.shield){ctx.strokeStyle='#ffcf1f';ctx.lineWidth=4;ctx.globalAlpha=.6+Math.sin(tclock*10)*.3;ctx.beginPath();ctx.arc(0,0,34,0,7);ctx.stroke();ctx.globalAlpha=1}
  ctx.restore();
}
MODES.kart={
  lives:true,btns:['left','right','a'],
  get aLabel(){const k=G&&G.k;return k&&k.item&&!k.roll?ITEMN[k.item]:'–'},
  init(){
    const x=kc(0);
    G.k={x,sp:0,dist:0,objs:[],shots:[],spawn:300,spin:0,boost:0,shield:0,start:3,item:null,roll:0,steerD:0,drift:0,best:3,pos:3,seg:0,duck:0,nduck:700,fin:false,tx:null,
      riv:RIV.map((r,i)=>({name:r[0],col:r[1],hair:r[2],d:80+i*70,lx:i%2?52:-52,sp:0,spin:0,pref:rnd(.9,1),oil:rnd(5,10),want:i%2?52:-52}))};
  },
  press(id){const k=G.k;if(id!=='a'||!k.item||k.roll>0||k.start>0)return;
    const it=k.item;k.item=null;
    if(it==='turbo'){k.boost=1.6;pop(k.x,360,'Turbo!','#ffe14d',26);SFX.reload()}
    else if(it==='ring'){k.shield=7;pop(k.x,360,'Dichtungsring als Schutz!','#ffcf1f',22);SFX.reload()}
    else if(it==='ente'){k.shots.push({s:k.dist+30,lx:k.x-kc(k.dist),life:3.5,duck:1});pop(k.x,360,'Ente los!','#ffe14d',24);beep(900,.12,'square',.05,400)}
    else{k.shots.push({s:k.dist+30,lx:k.x-kc(k.dist),life:2.2});beep(300,.15,'sawtooth',.05,-120)}},
  down(p){G.k.tx=p.x},move(p,held){if(held)G.k.tx=p.x},up(){G.k.tx=null},
  update(dt){
    const k=G.k;
    if(k.start>0){k.start-=dt;const n=Math.ceil(k.start);if(n!==k.lastN){k.lastN=n;n>0?beep(440,.15,'square',.05):beep(880,.35,'square',.06)}if(k.start>0)return;pop(W/2,220,'LOS!','#7dff9b',60)}
    if(k.fin)return;
    k.start-=dt;
    k.spin=Math.max(0,k.spin-dt);k.boost=Math.max(0,k.boost-dt);k.shield=Math.max(0,k.shield-dt);
    if(k.roll>0){k.roll-=dt;if(k.roll<=0)SFX.fix()}
    const cx=kc(k.dist),off=Math.abs(k.x-cx)>KHW-16;
    const base=430;let tgt=k.boost?base*1.55:k.spin?base*.4:base;if(off&&!k.boost)tgt*=.55;
    k.sp+=(tgt-k.sp)*Math.min(1,dt*(k.sp<tgt?1.6:3));
    k.dist+=k.sp*dt;
    let steer=(inp.right?1:0)-(inp.left?1:0);
    if(k.tx!=null&&!steer)steer=Math.max(-1,Math.min(1,(k.tx-k.x)/40));
    if(k.spin)steer=Math.sin(tclock*20)*.6;
    k.x+=steer*400*dt;k.x=Math.max(kc(k.dist)-KHW-60,Math.min(kc(k.dist)+KHW+60,k.x));
    if(off&&Math.random()<dt*25)G.parts.push({x:k.x+rnd(-15,15),y:KPY+20,vx:rnd(-60,60),vy:rnd(40,120),g:0,life:.6,col:'#7a6a4a',r:rnd(2,4)});
    // Driften: lange in eine Richtung lenken, dann loslassen
    const sd=Math.sign(Math.round(steer));
    if(sd&&sd===k.steerD&&!k.spin&&k.sp>300){k.drift+=dt;if(k.drift>.6&&Math.random()<dt*30)G.parts.push({x:k.x-sd*14+rnd(-6,6),y:KPY+26,vx:-sd*rnd(40,120),vy:rnd(20,80),g:0,life:.4,col:k.drift>1.3?'#ff9f1a':'#6fd3ff',r:rnd(2,4),fade:2})}
    else{if(k.drift>.9&&!k.spin){k.boost=Math.max(k.boost,k.drift>1.3?.9:.5);addPts(10);pop(k.x,370,'Drift-Turbo! +10','#6fd3ff',22);SFX.reload()}k.drift=0}
    k.steerD=sd;
    // Strecke füllen
    const END=KSEG*KSEGS;
    while(k.spawn<k.dist+700&&k.spawn<END-200){
      const s=k.spawn,r=Math.random();
      if(s>=k.nduck){k.nduck+=rnd(900,1400);k.objs.push({k:'duck',s,lx:rnd(-120,120)});k.spawn+=rnd(160,260);continue}
      if(Math.floor(s/900)!==Math.floor((s-260)/900)){for(const lx of[-90,0,90])k.objs.push({k:'box',s,lx})}
      else if(r<.22)k.objs.push({k:'boost',s,lx:rnd(-110,110)});
      else if(r<.45)k.objs.push({k:'cone',s,lx:rnd(-130,130)});
      else if(r<.62)k.objs.push({k:'puddle',s,lx:rnd(-110,110)});
      else if(r<.72)k.objs.push({k:'tractor',s,lx:rnd(-100,100),v:110});
      k.spawn+=rnd(160,260);
    }
    for(const o of k.objs){if(o.v)o.s+=o.v*dt;
      const ox=kc(o.s)+o.lx,oy=ksy(o.s),w={box:16,boost:18,cone:14,puddle:30,tractor:26,duck:16,oil:24}[o.k];
      if(!o.hit&&Math.abs(ox-k.x)<w+16&&Math.abs(oy-KPY)<(o.k==='tractor'?44:26)){o.hit=1;
        if(o.k==='box'){o.dead=1;if(!k.item&&!(k.roll>0)){k.item=['turbo','schlamm','ring','ente','schlamm','ente'][Math.floor(Math.random()*6)];k.roll=.8;beep(660,.08,'square',.04)}}
        else if(o.k==='boost'){k.boost=Math.max(k.boost,1.1);pop(k.x,370,'Boost!','#ffe14d',24);SFX.reload()}
        else if(o.k==='duck'){o.dead=1;addPts(100);if(!k.item&&!(k.roll>0)){k.item='ente';pop(k.x,370,'+100 Entchen! Jetzt werfen!','#ffe14d',22)}else pop(k.x,370,'+100 Entchen!','#ffe14d');SFX.bonus()}
        else if(k.shield){k.shield=0;o.dead=1;pop(k.x,370,'Abgeprallt!','#ffcf1f',22);beep(500,.1,'square',.05)}
        else if(o.k==='puddle'||o.k==='oil'){k.spin=.9;pop(k.x,370,o.k==='oil'?'Ölfleck!':'Rutschig!','#8fd0ef',22);beep(200,.3,'sine',.05,-100)}
        else if(hurt(o.k==='cone'?'Baustelle übersehen!':'Trecker gerammt!')){k.sp*=.35;k.spin=.6;burst(k.x,KPY,'#ffcf1f')}}}
    // Kollegen
    for(const r of k.riv){
      r.spin=Math.max(0,r.spin-dt);
      const gap=r.d-k.dist;let tg=base*r.pref*(gap<-500?1.18:gap>600?.86:1);if(r.spin)tg*=.35;
      if(r.d>=END)tg=0;
      r.sp+=(tg-r.sp)*Math.min(1,dt*1.5);r.d+=r.sp*dt;
      if(Math.random()<dt*.5)r.want=rnd(-110,110);
      for(const o of k.objs)if(o.k!=='box'&&o.k!=='boost'&&o.k!=='duck'&&o.s>r.d&&o.s-r.d<140&&Math.abs(o.lx-r.want)<40)r.want=o.lx>0?o.lx-80:o.lx+80;
      r.lx+=Math.max(-1,Math.min(1,(r.want-r.lx)/30))*160*dt;
      const rx=kc(r.d)+r.lx,ry=ksy(r.d);
      if(Math.abs(rx-k.x)<36&&Math.abs(ry-KPY)<44){const push=Math.sign(k.x-rx)||1;k.x+=push*360*dt;r.lx-=push*240*dt;if(!r.bump){r.bump=1;beep(160,.08,'square',.05)}}else r.bump=0;
      r.oil-=dt;if(r.oil<=0){r.oil=rnd(7,13);if(gap>60&&gap<420)k.objs.push({k:'oil',s:r.d-40,lx:r.lx})}
    }
    // Schlammbatzen
    for(const sh of k.shots){sh.s+=(k.sp+420)*dt;sh.life-=dt;
      if(sh.duck){const t=k.riv.filter(r=>r.d>sh.s-20).sort((a,b)=>a.d-b.d)[0];if(t)sh.lx+=Math.max(-1,Math.min(1,(t.lx-sh.lx)/20))*260*dt}
      for(const r of k.riv)if(!sh.dead&&Math.abs(r.d-sh.s)<34&&Math.abs(r.lx-sh.lx)<34){sh.dead=1;r.spin=1.3;addPts(10);pop(kc(r.d)+r.lx,ksy(r.d)-30,r.name+(sh.duck?' von der Ente erwischt! +10':' eingeseift! +10'),'#7dff9b',20);burst(kc(r.d)+r.lx,ksy(r.d),'#6b4a2a')}}
    k.shots=k.shots.filter(s=>!s.dead&&s.life>0);
    k.objs=k.objs.filter(o=>!o.dead&&o.s>k.dist-200);
    // Platz und Überholen
    const pos=1+k.riv.filter(r=>r.d>k.dist).length;
    if(pos<k.best){addPts(10*(k.best-pos));pop(k.x,330,'Überholt! +'+10*(k.best-pos),'#7dff9b',22);k.best=pos}
    k.pos=pos;
    const seg=Math.min(KSEGS-1,Math.floor(k.dist/KSEG));if(seg>k.seg){k.seg=seg;pop(W/2,180,seg===KSEGS-1?'Letzte Etappe!':'Etappe '+(seg+1)+' von '+KSEGS,'#ffcf1f',36);SFX.reload()}
    if(k.dist>=END){k.fin=true;const t=G.time,bonus=Math.max(20,Math.round((75-t)/2)*10);G.kartTime=t;pop(W/2,220,(pos===1?'1. Platz! ':pos+'. Platz! ')+t.toFixed(1)+' s','#ffe14d',36);pop(W/2,290,'Tempo-Bonus +'+bonus,'#7dff9b',30);win(bonus)}
  },
  draw(){
    const k=G.k,th=G.L.th;
    for(let y=0;y<H;y+=6){const s=k.dist+(KPY-y),c=kc(s),band=Math.floor(s/90)%2;
      ctx.fillStyle=band?'#839052':th.ground;ctx.fillRect(0,y,W,9);
      ctx.fillStyle='#4a4f54';ctx.fillRect(c-KHW,y,KHW*2,9);
      ctx.fillStyle=Math.floor(s/40)%2?'#e23b2e':'#f4f6f7';ctx.fillRect(c-KHW-10,y,10,9);ctx.fillRect(c+KHW,y,10,9);
      if(Math.floor(s/50)%2){ctx.fillStyle='#d8dcdf';ctx.fillRect(c-3,y,6,9)}}
    // Bäume
    const s0=Math.floor((k.dist-150)/130);
    for(let i=s0;i<s0+6;i++)for(const side of[-1,1]){const s=i*130+(side>0?60:0),y=ksy(s),x=kc(s)+side*(KHW+60+(Math.abs(i*53+(side>0?17:0))%5)*28);
      ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(x+6,y+8,26,14,0,0,7);ctx.fill();ctx.fillStyle=th.tree;ctx.beginPath();ctx.arc(x,y,24,0,7);ctx.fill();ctx.fillStyle='#ffffff22';ctx.beginPath();ctx.arc(x-8,y-8,10,0,7);ctx.fill()}
    // Etappen-Linien und Ziel
    for(let g=0;g<=KSEGS;g++){const s=g*KSEG,y=ksy(s);if(y<-40||y>H+110)continue;const c=kc(s);
      for(let i=0;i<17;i++)for(let j=0;j<2;j++){ctx.fillStyle=(i+j)%2?'#111':'#fff';ctx.fillRect(c-KHW+i*20,y-10+j*10,20,10)}
      if(g>0){ctx.fillStyle='#555';ctx.fillRect(c-KHW-24,y-70,8,70);ctx.fillRect(c+KHW+16,y-70,8,70);ctx.fillStyle=g===KSEGS?'#1e6b3a':'#2c5fae';rr(c-KHW-24,y-96,KHW*2+48,32,6);ctx.fill();
        ctx.fillStyle='#fff';ctx.font='400 20px "Lilita One",sans-serif';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillText(g===KSEGS?'ZIEL: Kläranlage Lehmbach':'Etappe '+(g+1),c,y-73)}}
    for(const o of k.objs){const x=kc(o.s)+o.lx,y=ksy(o.s);if(y<-60||y>H+60)continue;
      if(o.k==='duck'){drawDuck({x,y,vx:1});continue}
      ctx.save();ctx.translate(x,y);
      if(o.k==='box'){ctx.translate(0,Math.sin(tclock*4+o.lx)*2);ctx.rotate(Math.sin(tclock*2+o.lx)*.15);ctx.fillStyle='#0004';ctx.fillRect(-14,-10,32,28);
        const hue=Math.floor(tclock*120+o.lx+360)%360;ctx.fillStyle='hsl('+hue+',70%,55%)';rr(-16,-16,32,32,6);ctx.fill();ctx.fillStyle='#ffffffcc';rr(-12,-12,24,24,4);ctx.fill();
        ctx.strokeStyle='#2b3840';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,6,0,7);ctx.stroke();for(let a=0;a<6;a++){ctx.save();ctx.rotate(a*Math.PI/3+tclock);ctx.fillStyle='#2b3840';ctx.fillRect(-2,-11,4,5);ctx.restore()}}
      else if(o.k==='boost'){ctx.fillStyle='#ff9f1a55';rr(-20,-26,40,52,6);ctx.fill();const ph=(tclock*3)%1;for(let i=0;i<3;i++){ctx.fillStyle=i===Math.floor(ph*3)?'#fff36b':'#ffcf1f';ctx.beginPath();ctx.moveTo(-16,14-i*14);ctx.lineTo(0,2-i*14);ctx.lineTo(16,14-i*14);ctx.lineTo(16,20-i*14);ctx.lineTo(0,8-i*14);ctx.lineTo(-16,20-i*14);ctx.fill()}}
      else if(o.k==='cone'){ctx.fillStyle='#ff6a00';ctx.beginPath();ctx.moveTo(-14,12);ctx.lineTo(0,-16);ctx.lineTo(14,12);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(-8,-2,16,4)}
      else if(o.k==='puddle'){ctx.fillStyle='#6f9fc0aa';ctx.beginPath();ctx.ellipse(0,0,32,16,0,0,7);ctx.fill();ctx.strokeStyle='#ffffff66';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(-6,-3,14,6,0,0,7);ctx.stroke()}
      else if(o.k==='oil'){ctx.fillStyle='#1a1a1acc';ctx.beginPath();ctx.ellipse(0,0,26,13,0,0,7);ctx.fill();ctx.fillStyle='#8a5cff55';ctx.beginPath();ctx.ellipse(-5,-3,10,4,0,0,7);ctx.fill()}
      else if(o.k==='tractor'){ctx.fillStyle='#1b1b1b';ctx.fillRect(-32,10,14,30);ctx.fillRect(18,10,14,30);ctx.fillRect(-26,-36,10,18);ctx.fillRect(16,-36,10,18);ctx.fillStyle='#3a8a3a';rr(-20,-40,40,80,6);ctx.fill();ctx.fillStyle='#2b3840';ctx.fillRect(-14,4,28,22)}
      ctx.restore()}
    for(const sh of k.shots){const x=kc(sh.s)+sh.lx,y=ksy(sh.s);if(sh.duck){drawDuck({x,y,vx:1});continue}ctx.fillStyle='#6b4a2a';ctx.beginPath();ctx.arc(x,y,9,0,7);ctx.fill();ctx.fillStyle='#8a6a3a';ctx.beginPath();ctx.arc(x-3,y-3,4,0,7);ctx.fill()}
    for(const r of k.riv){const y=ksy(r.d);if(y<-50||y>H+50)continue;const x=kc(r.d)+r.lx;
      drawKart(x,y,r.col,r.hair,{rot:r.spin?Math.sin(tclock*25)*.6:0});
      ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.lineWidth=3;ctx.strokeStyle='#0b1e24';ctx.strokeText(r.name,x,y-36);ctx.fillStyle='#fff';ctx.fillText(r.name,x,y-36)}
    if(G.inv>0&&Math.sin(tclock*30)>0)ctx.globalAlpha=.4;
    const st=(inp.right?1:0)-(inp.left?1:0);
    drawKart(k.x,KPY,'#ff9f1a',HAIR,{blau:'#2c5fae',siren:1,shield:k.shield>0,rot:k.spin?Math.sin(tclock*25)*.5:st*(k.drift>.6?.28:.1)});
    if(k.boost){ctx.fillStyle='#ffcf1f';ctx.beginPath();ctx.moveTo(k.x-9,KPY+30);ctx.lineTo(k.x,KPY+48+Math.random()*14);ctx.lineTo(k.x+9,KPY+30);ctx.fill()}
    ctx.globalAlpha=1;
    // Platz-Anzeige und Item
    ctx.textBaseline='alphabetic';ctx.textAlign='right';ctx.lineWidth=6;ctx.strokeStyle='#0b1e24';ctx.font='400 64px "Lilita One",sans-serif';const pt=k.pos+'.';ctx.strokeText(pt,W-60,150);ctx.fillStyle=k.pos===1?'#ffe14d':'#fff';ctx.fillText(pt,W-60,150);
    ctx.font='400 22px "Lilita One",sans-serif';ctx.strokeText('/3',W-24,150);ctx.fillText('/3',W-24,150);
    ctx.fillStyle='#0b1e24b0';rr(W-112,170,92,78,12);ctx.fill();ctx.textAlign='center';ctx.fillStyle='#cfe0e3';ctx.font='700 12px Nunito,sans-serif';ctx.fillText('Item',W-66,186);
    const shown=k.roll>0?['turbo','schlamm','ring','ente'][Math.floor(tclock*12)%4]:k.item;
    if(shown){ctx.font='400 18px "Lilita One",sans-serif';ctx.fillStyle=shown==='turbo'?'#ffe14d':shown==='ring'?'#ffcf1f':shown==='ente'?'#fff36b':'#c99a6a';ctx.fillText(ITEMN[shown],W-66,214);ctx.fillStyle='#cfe0e3';ctx.font='700 11px Nunito,sans-serif';if(!(k.roll>0))ctx.fillText('A / Leertaste',W-66,236)}
    else{ctx.fillStyle='#ffffff77';ctx.font='700 11px Nunito,sans-serif';ctx.fillText('Bunte Kisten',W-66,212);ctx.fillText('einsammeln',W-66,226)}
    ctx.textAlign='left';ctx.fillStyle='#0b1e24b0';rr(20,80,130,40,10);ctx.fill();ctx.fillStyle='#fff';ctx.font='400 24px "Lilita One",sans-serif';ctx.fillText(Math.max(0,G.time).toFixed(1)+' s',34,109);
    // Startampel
    if(k.start>-.8){const n=Math.ceil(k.start);ctx.fillStyle='#0b1e24e0';rr(W/2-90,120,180,64,14);ctx.fill();
      for(let i=0;i<3;i++){ctx.fillStyle=k.start<=0?'#38d66b':(3-n)>=i?'#ff3b30':'#3a2222';ctx.beginPath();ctx.arc(W/2-50+i*50,152,20,0,7);ctx.fill()}}
    drawParts();drawWeather(th);
  },
  hud(){const k=G.k;return{label:'Etappe '+Math.min(KSEGS,k.seg+1)+' von '+KSEGS+' nach Lehmbach',frac:Math.min(1,k.dist/(KSEG*KSEGS)),good:1}}
};
