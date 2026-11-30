const TYPES={
  leck:{taps:1,label:'Leck'},
  motor:{taps:2,label:'Motorschaden'},
  zu:{taps:3,label:'Verstopfung'},
  eis:{taps:4,label:'Eingefroren'},
  gross:{taps:6,label:'Großschaden'}
};
function pumpInit(L){
  G.over=0;G.stage=0;G.seals=L.seals;G.reload=0;G.next=1.2;G.duck=null;G.rat=null;G.nduck=rnd(5,9);G.nrat=rnd(8,13);
  G.cracks=[];G.ncrack=rnd(4,6);G.nbolt=rnd(5,8);G.bolt=null;G.light={x:480,y:330};
  const n=L.pumps,front=Math.ceil(n/2),back=n-front;G.pumps=[];
  const seed=G.lv*7.3;const jit=k=>Math.sin(seed+k*2.1)*22;
  for(let k=0;k<back;k++)G.pumps.push(mkPump(150+(k+.5)*(680/back)+jit(k),318,.7));
  for(let k=0;k<front;k++)G.pumps.push(mkPump(150+(k+.5)*(680/front)+jit(k+5)*.5,448,1));
  G.dirk={swing:0};
}
function mkPump(x,y,s){return{x,y,s,broken:null,hp:0,t:0,rot:Math.random()*6,shake:0,ok:0}}
function pickType(w){const ks=Object.keys(w);let r=Math.random()*ks.reduce((a,k)=>a+w[k],0);for(const k of ks){if((r-=w[k])<=0)return k}return'leck'}
function breakPump(p,t){p.broken=t;p.hp=TYPES[t].taps;p.t=0;p.chained=false}

function pumpUpdate(dt){
  const L=G.L;
  G.dirk.swing=Math.max(0,G.dirk.swing-dt*5);
  if(G.reload>0){G.reload-=dt;if(G.reload<=0){G.seals=L.seals}}
  G.next-=dt;
  const broken=G.pumps.filter(p=>p.broken);
  if(G.next<=0){
    const ok=G.pumps.filter(p=>!p.broken);
    const D=pumpDiff();
    if(ok.length&&broken.length<D.max){breakPump(ok[Math.floor(Math.random()*ok.length)],pickType(D.w));SFX.bad()}
    G.next=rnd(L.iv[0],L.iv[1])*D.iv;
  }
  let rise=0;
  for(const p of G.pumps){
    p.rot+=dt*(p.broken?1:9);p.shake=Math.max(0,p.shake-dt*4);p.ok=Math.max(0,p.ok-dt);
    if(p.broken){p.t+=dt;rise+=L.leak*pumpDiff().leak*(1+p.t*.06);emit(p,dt);
      if(L.chain&&p.t>4&&!p.chained){p.chained=true;let best=null,bd=1e9;for(const q of G.pumps)if(!q.broken){const dd=Math.abs(q.x-p.x)+Math.abs(q.y-p.y)*2;if(dd<bd){bd=dd;best=q}}
        if(best){breakPump(best,'leck');best.chained=true;pop(best.x,best.y-150*best.s,'Kettenreaktion!','#ff8a5c',22);SFX.bad()}}}
  }
  if(L.pipes){G.ncrack-=dt;if(G.ncrack<=0){G.ncrack=rnd(4,7);if(G.cracks.length<2){let x=0;for(let k=0;k<10;k++){x=rnd(170,820);if(!G.cracks.some(c=>Math.abs(c.x-x)<90))break}G.cracks.push({x,y:397,hp:2,t:0});pop(x,370,'Rohrbruch!','#8fd0ef',22);SFX.bad()}}
    for(const c of G.cracks){c.t+=dt;rise+=L.leak*.8;if(Math.random()<dt*45)G.parts.push({x:c.x+rnd(-6,6),y:c.y-6,vx:rnd(-60,60),vy:-rnd(150,300),g:500,life:1,col:Math.random()<.5?'#8fd0ef':'#d6f0fb',r:rnd(2,4),fade:1.5})}}
  if(L.bolts){G.nbolt-=dt;if(G.nbolt<=0){G.nbolt=rnd(6,9);const ok=G.pumps.filter(p=>!p.broken).sort(()=>Math.random()-.5).slice(0,2);
    if(ok.length){G.flash=1;G.bolt={x:ok[0].x,y:ok[0].y-100*ok[0].s};ok.forEach(p=>breakPump(p,'motor'));pop(ok[0].x,ok[0].y-150*ok[0].s,'Blitzeinschlag!','#fff36b',24);beep(60,.6,'sawtooth',.08,-30)}}}
  G.over=Math.max(0,Math.min(100,G.over+(rise?rise:-L.drain)*dt));
  // Bonus-Ziele
  const BS=L.sc.basins;
  G.nduck-=dt;if(G.nduck<=0&&!G.duck){const b=BS[Math.floor(Math.random()*BS.length)],dir=Math.random()<.5?1:-1;G.duck={x:b.x-dir*b.rx*.75,y:b.y-4,vx:dir*rnd(30,48),b}}
  if(G.duck){G.duck.x+=G.duck.vx*dt;if(Math.abs(G.duck.x-G.duck.b.x)>G.duck.b.rx*.8){G.duck=null;G.nduck=rnd(7,12)}}
  if(L.rat){G.nrat-=dt;if(G.nrat<=0&&!G.rat){const dir=Math.random()<.5?1:-1;G.rat={x:dir>0?-30:W+30,y:474,vx:dir*rnd(190,260)}}}
  if(G.rat){G.rat.x+=G.rat.vx*dt;if(G.rat.x<-40||G.rat.x>W+40){G.rat=null;G.nrat=rnd(9,15)}}
  // Endlos: Schwierigkeitsstufe ansagen
  const st=Math.floor(G.time/30);if(L.endless&&st>(G.stage||0)){G.stage=st;pop(W/2,150,'Schicht-Stufe '+(st+1)+': alles wird schneller!','#ffcf1f',30);SFX.bad()}
  if(G.over>=100){if(L.endless){const m=Math.floor(G.time/60),sec=Math.floor(G.time%60);G.L=Object.assign({},L,{done:'Du hast Büchel '+m+':'+String(sec).padStart(2,'0')+' Minuten lang gehalten, dann ist das Becken übergelaufen. '+L.done});win(0,'Übergelaufen! Schichtende.')}else lose(G.L.name+' ist übergelaufen.')}
}
// Schwierigkeit: im Endlos-Modus wächst sie mit der Zeit
function pumpDiff(){
  const L=G.L;
  if(!L.endless){const prog=1-G.time/L.time;return{iv:1-prog*.25,max:L.max,leak:1,w:L.w}}
  const t=G.time;
  const w={leck:1,motor:Math.min(1,.2+t/60),zu:t>35?Math.min(1,(t-35)/50):0,eis:t>80?Math.min(.8,(t-80)/60):0,gross:t>120?Math.min(.7,(t-120)/80):0};
  return{iv:Math.max(.28,1/(1+t/45)),max:Math.min(G.pumps.length,2+Math.floor(t/25)),leak:1+t/100,w};
}
function emit(p,dt){
  const s=p.s,b=p.broken;
  if((b==='leck'||b==='gross')&&Math.random()<dt*40){const dir=Math.random()<.5?-1:1;G.parts.push({x:p.x-12*s,y:p.y-96*s,vx:dir*rnd(40,140)*s,vy:-rnd(80,180)*s,g:420,life:1,col:Math.random()<.5?'#8fd0ef':'#b9e4f5',r:rnd(2,4)*s,fade:1.6})}
  if(b==='motor'||b==='gross'){
    if(Math.random()<dt*10)G.parts.push({x:p.x+25*s+rnd(-8,8),y:p.y-64*s,vx:rnd(-10,10),vy:-rnd(30,60),g:-10,life:1,col:'#55595c',r:rnd(6,11)*s,fade:.9,smoke:1});
    if(Math.random()<dt*14)G.parts.push({x:p.x+25*s,y:p.y-42*s,vx:rnd(-160,160)*s,vy:-rnd(60,200)*s,g:500,life:.5,col:'#ffd23f',r:2*s,fade:2.5})}
  if(b==='zu'&&Math.random()<dt*12)G.parts.push({x:p.x-12*s+rnd(-12,12)*s,y:p.y-98*s,vx:rnd(-30,30)*s,vy:-rnd(40,110)*s,g:300,life:1,col:Math.random()<.5?'#6b4a2a':'#4d3a22',r:rnd(3,6)*s,fade:1.3});
  if(b==='eis'&&Math.random()<dt*8)G.parts.push({x:p.x+rnd(-40,40)*s,y:p.y-rnd(20,100)*s,vx:0,vy:-10,g:0,life:1,col:'#ffffff',r:rnd(1.5,3)*s,fade:1.5})
}
const TB={x:845,y:468,w:96,h:66};
function inTB(p){return p.x>TB.x-10&&p.x<TB.x+TB.w+10&&p.y>TB.y-14&&p.y<TB.y+TB.h+6}
function reload(){if(G.reload>0||G.seals===G.L.seals)return;G.reload=G.L.reloadT;SFX.reload();pop(TB.x+48,TB.y-10,'Nachfüllen …','#ffcf1f',20)}
function pumpDown(p){
  G.light=p;
  if(inTB(p)){reload();return}
  if(G.reload>0)return;
  if(G.seals<=0){SFX.empty();if(!G.pops.some(q=>q.empty))G.pops.push({x:p.x,y:p.y,text:'Dichtungen leer! Kasten antippen',col:'#ff8a5c',size:20,life:1,empty:1});return}
  G.seals--;G.dirk.swing=1;
  if(G.duck&&Math.hypot(p.x-G.duck.x,p.y-G.duck.y)<32){addPts(100);pop(G.duck.x,G.duck.y-20,'+100 Entchen!','#ffe14d');burst(G.duck.x,G.duck.y,'#ffe14d');SFX.bonus();G.duck=null;G.nduck=rnd(8,13);return}
  if(G.rat&&Math.hypot(p.x-G.rat.x,p.y-G.rat.y)<34){addPts(100);pop(G.rat.x,G.rat.y-24,'+100 Ratte verscheucht','#ffe14d',20);burst(G.rat.x,G.rat.y,'#a7a7a7');SFX.bonus();G.rat=null;G.nrat=rnd(9,15);return}
  for(const c of G.cracks){if(Math.abs(p.x-c.x)<45&&p.y>365&&p.y<428){
    c.hp--;SFX.hit();burst(c.x,c.y,'#ffd23f',6);
    if(c.hp<=0){const pts=10+(c.t<1.5?5:0);addPts(pts);G.fixed++;G.lvFixed++;pop(c.x,c.y-30,'+'+pts,'#7dff9b');SFX.fix();burst(c.x,c.y,'#7dff9b',14);G.cracks=G.cracks.filter(x=>x!==c)}
    else pop(c.x,c.y-30,'Klonk!','#fff',20);
    return}}
  for(let i=G.pumps.length-1;i>=0;i--){
    const q=G.pumps[i],s=q.s;
    if(p.x>q.x-58*s&&p.x<q.x+58*s&&p.y>q.y-128*s&&p.y<q.y+10){
      if(q.broken){
        q.hp--;q.shake=1;SFX.hit();burst(q.x,q.y-55*s,'#ffd23f',6);
        if(q.hp<=0){
          const speed=q.t<1.5?5:0,pts=10+speed;addPts(pts);G.fixed++;G.lvFixed++;
          pop(q.x,q.y-130*s,'+'+pts,'#7dff9b');if(speed)pop(q.x,q.y-100*s,'Blitzschnell!','#ffe14d',18);
          q.broken=null;q.ok=1;burst(q.x,q.y-60*s,'#7dff9b',16);SFX.fix();
        }else pop(q.x,q.y-128*s,'Klonk!','#fff',20);
      }else{addPts(-5);q.shake=.6;pop(q.x,q.y-128*s,'Läuft doch! -5','#ff8a5c',20);SFX.miss()}
      return;
    }
  }
  burst(p.x,p.y,'#c9d3d6',5);SFX.miss();
}
function drawPump(p){
  const s=p.s,b=p.broken;let x=p.x+(p.shake?Math.sin(tclock*60)*4*p.shake:0)+(b==='zu'||b==='gross'?Math.sin(tclock*30)*1.5:0),y=p.y;
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(0,2,54,8,0,0,7);ctx.fill();
  ctx.fillStyle='#8b9397';ctx.fillRect(-48,-12,96,12);ctx.fillStyle='#b3babd';ctx.fillRect(-48,-12,96,3);
  // outlet pipe
  ctx.fillStyle='#7a868d';ctx.fillRect(-20,-100,16,50);ctx.fillStyle='#9aa7ae';ctx.fillRect(-20,-100,5,50);
  ctx.fillStyle='#5b666c';ctx.fillRect(-26,-104,28,8);ctx.fillRect(-26,-66,28,6);
  // motor
  rr(4,-62,44,40,6);ctx.fillStyle=b==='motor'||b==='gross'?'#4a3b3b':'#384954';ctx.fill();
  ctx.fillStyle='#ffffff22';for(let i=0;i<5;i++)ctx.fillRect(9+i*8,-58,3,32);
  ctx.fillStyle='#262f35';ctx.fillRect(-2,-46,10,10);
  // casing
  ctx.fillStyle=({zu:'#6d5a3c',eis:'#bfe3f2',gross:'#9b3a32'})[b]||'#2f7fb5';ctx.beginPath();ctx.arc(-12,-40,28,0,7);ctx.fill();
  ctx.fillStyle=({zu:'#8a7350',eis:'#e9f7fd',gross:'#c45a4f'})[b]||'#5aa6d8';ctx.beginPath();ctx.arc(-16,-45,20,3.6,5.4);ctx.lineTo(-12,-40);ctx.fill();
  ctx.fillStyle='#1d4f72';ctx.beginPath();ctx.arc(-12,-40,9,0,7);ctx.fill();
  ctx.strokeStyle='#cfe7f5';ctx.lineWidth=3;for(let i=0;i<3;i++){const a=p.rot+i*2.09;ctx.beginPath();ctx.moveTo(-12,-40);ctx.lineTo(-12+Math.cos(a)*8,-40+Math.sin(a)*8);ctx.stroke()}
  if(b==='eis'){ctx.fillStyle='#e9f7fd';for(let i=0;i<6;i++){const ix=-36+i*12;ctx.beginPath();ctx.moveTo(ix,-14);ctx.lineTo(ix+6,-14);ctx.lineTo(ix+3,-2-(i%2)*6);ctx.fill()}ctx.fillStyle='#ffffffcc';ctx.fillRect(-48,-15,96,4);ctx.fillRect(4,-66,44,5)}
  // gauge
  ctx.fillStyle='#eef2f3';ctx.beginPath();ctx.arc(-12,-82,8,0,7);ctx.fill();ctx.strokeStyle=b?'#d22':'#222';ctx.lineWidth=2;const ga=b?(-.4+Math.sin(tclock*20)*.5):-2.2;ctx.beginPath();ctx.moveTo(-12,-82);ctx.lineTo(-12+Math.cos(ga)*6,-82+Math.sin(ga)*6);ctx.stroke();
  // light
  const blink=b&&Math.sin(tclock*14)>0;ctx.fillStyle=b?(blink?'#ff3b30':'#7a1a15'):'#43d96b';ctx.beginPath();ctx.arc(26,-68,6,0,7);ctx.fill();
  if(blink){ctx.fillStyle='#ff3b3044';ctx.beginPath();ctx.arc(26,-68,16,0,7);ctx.fill()}
  if(p.ok){ctx.strokeStyle=`rgba(125,255,155,${p.ok})`;ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,-50,60+(1-p.ok)*30,0,7);ctx.stroke()}
  ctx.restore();
  if(b){
    const by=y-118*s+Math.sin(tclock*6)*3,urg=Math.min(1,p.t/5);
    ctx.fillStyle=`rgb(${255},${Math.round(200-urg*150)},${Math.round(40-urg*20)})`;rr(x-34*s,by-26*s,68*s,24*s,8*s);ctx.fill();
    ctx.fillStyle='#1b1b10';ctx.font=`800 ${Math.round(13*s)}px Nunito,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(TYPES[b].label,x,by-14*s);
    for(let i=0;i<TYPES[b].taps;i++){ctx.fillStyle=i<p.hp?'#ff3b30':'#ffffff66';ctx.beginPath();ctx.arc(x+(i-(TYPES[b].taps-1)/2)*14*s,by+8*s,5*s,0,7);ctx.fill()}
  }
}
function drawToolbox(){
  const t=TB,empty=G.seals===0&&G.reload<=0,bl=empty&&Math.sin(tclock*10)>0;
  ctx.fillStyle=bl?'#ffcf1f':'#c8322b';rr(t.x,t.y+18,t.w,t.h-22,8);ctx.fill();ctx.fillStyle='#00000033';ctx.fillRect(t.x,t.y+34,t.w,4);
  ctx.strokeStyle='#5a5f63';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(t.x+28,t.y+18);ctx.lineTo(t.x+28,t.y+6);ctx.lineTo(t.x+68,t.y+6);ctx.lineTo(t.x+68,t.y+18);ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='800 13px Nunito,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(G.reload>0?'Moment …':empty?'Nachfüllen!':'Dichtungen',t.x+t.w/2,t.y+48);
  for(let i=0;i<G.L.seals;i++){const cx=t.x-14-(i%5)*16,cy=t.y+30+Math.floor(i/5)*16;ctx.strokeStyle=i<G.seals?'#ffcf1f':'#ffffff30';ctx.lineWidth=4;ctx.beginPath();ctx.arc(cx,cy,5,0,7);ctx.stroke()}
}
let dk=null,dkc=null;
function drawDark(){
  if(!dk){dk=document.createElement('canvas');dk.width=W;dk.height=H;dkc=dk.getContext('2d')}
  const c=dkc;c.globalCompositeOperation='source-over';c.clearRect(0,0,W,H);c.fillStyle='rgba(3,8,22,.88)';c.fillRect(0,0,W,H);
  c.globalCompositeOperation='destination-out';
  const hole=(x,y,r)=>{const g=c.createRadialGradient(x,y,r*.35,x,y,r);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
  hole(G.light.x,G.light.y,135);hole(DIRKX+10,470,90);
  for(const p of G.pumps)if(p.broken)hole(p.x,p.y-80*p.s,95*p.s);
  for(const q of G.cracks)hole(q.x,380,70);
  ctx.drawImage(dk,0,0,W,H);
}

function pumpDraw(){
  const L=G.L;
  drawScene(L);
  if(G.duck)drawDuck(G.duck);
  G.pumps.filter(p=>p.s<1).forEach(drawPump);
  G.cracks.forEach(drawCrack);
  G.pumps.filter(p=>p.s>=1).forEach(drawPump);
  drawCatwalk();
  if(G.rat)drawRat(G.rat);
  drawParts();
  drawDirkS(DIRKX,532,1,{swing:G.dirk.swing});
  drawToolbox();
  drawWeather(L.th);
  if(L.th.night&&!L.dark){ctx.fillStyle='#06102a40';ctx.fillRect(0,0,W,H)}
  if(L.dark)drawDark();
  if(G.bolt&&G.flash>.6){ctx.strokeStyle='#fffbd0';ctx.lineWidth=4;ctx.beginPath();let x=G.bolt.x+rnd(-40,40);ctx.moveTo(x,0);for(let y=40;y<G.bolt.y;y+=40){x+=rnd(-25,25);ctx.lineTo(x,y)}ctx.lineTo(G.bolt.x,G.bolt.y);ctx.stroke()}
}
MODES.pump={init:pumpInit,update:pumpUpdate,draw:pumpDraw,down:pumpDown,move:p=>{G.light=p},press:id=>{if(id==='a')reload()},
  hud:()=>({label:'Überlauf-Pegel',frac:G.over/100}),survive:true};
