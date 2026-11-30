/* ---------- Level 10: Jump-and-Run-Finale in 3 Abschnitten ---------- */
const PGY=470,PSTAGES=3,PH=66,PWH=12;
function platGen(N){
  const n=Math.min(N,5),S={solids:[],rats:[],gas:[],items:[],flags:[],len:3600+Math.min(N,4)*1300};
  const R=(a,b)=>a+Math.random()*(b-a);
  let x=0,first=true;
  const ground=(a,b)=>S.solids.push({x:a,y:PGY,w:b-a,h:120,k:'ground'});
  while(x<S.len-700){
    const segLen=first?700:R(400,Math.max(520,780-n*60));const a=x,b=x+segLen;ground(a,b);
    if(!first){
      const r=Math.random();
      if(r<.35){const h=R(60,105+n*5),px=a+R(120,segLen-180);S.solids.push({x:px,y:PGY-h,w:56,h,k:'pipe'});
        if(Math.random()<.5)S.items.push({x:px+28,y:PGY-h-40,k:'seal'})}
      if(r>.25){const bx=a+R(80,Math.max(90,segLen-260)),cnt=3+Math.floor(Math.random()*3),q=Math.floor(Math.random()*cnt);
        const clash=S.solids.some(s=>s.k==='pipe'&&s.x<bx+cnt*34+20&&s.x+s.w>bx-20);
        if(!clash){for(let i=0;i<cnt;i++)S.solids.push({x:bx+i*34,y:PGY-128,w:34,h:34,k:i===q||Math.random()<.2?'box':'brick'});
          if(Math.random()<.5)for(let i=0;i<cnt;i++)S.items.push({x:bx+17+i*34,y:PGY-128-40,k:'seal'})}}
      const nr=Math.random()<.35+n*.15?1+(Math.random()<n*.2?1:0):0;
      for(let i=0;i<nr;i++){const rx=a+R(60,segLen-60);if(!S.solids.some(s=>s.k==='pipe'&&rx+20>s.x&&rx-20<s.x+s.w))S.rats.push({x:rx,vx:-(60+n*12),alive:true})}
      if(Math.random()<.18+n*.08)S.gas.push({x:a+segLen*.5,y:R(150,240),ph:Math.random()*6});
      if(Math.abs(a-S.len/2)<500&&!S.flags.length)S.flags.push({x:a+60,hit:false});
    }else for(let i=0;i<4;i++)S.items.push({x:200+i*70,y:PGY-40,k:'seal'});
    first=false;x=b;
    const g=Math.random();
    if(g<.55){const w=R(80,Math.min(185,120+n*20));for(let i=0;i<3;i++)S.items.push({x:x+w*(i+1)/4,y:PGY-110-Math.sin((i+1)/4*Math.PI)*40,k:'seal'});x+=w}
    else if(g<.8||n===1){const w=R(220,300);S.solids.push({x:x+w/2-50,y:PGY-90,w:100,h:12,k:'plat',oneway:1});S.items.push({x:x+w/2,y:PGY-130,k:'seal'});x+=w}
    else{const w=R(320,400);S.solids.push({x:x+40,y:PGY-60,w:100,h:12,k:'plat',oneway:1,mv:{a:x+20,b:x+w-120,sp:70+n*15,dir:1}});x+=w}
  }
  ground(x,S.len+400);
  const bl=S.solids.filter(s=>s.k==='brick');if(bl.length){const s=bl[Math.floor(Math.random()*bl.length)];S.items.push({x:s.x+17,y:s.y-24,k:'duck'})}
  return S;
}
MODES.plat={
  lives:true,endless:true,btns:['left','right','a'],aLabel:'Springen',
  init(){G.p={stage:1,x:80,y:PGY,vx:0,vy:0,on:true,face:1,run:0,cam:0,check:80,coy:0,done:false,nb:rnd(4,7),gate:false};this.stage(1)},
  stage(n){const p=G.p;p.stage=n;p.S=platGen(n);p.x=80;p.y=PGY;p.vx=0;p.vy=0;p.on=true;p.check=80;p.cam=0;p.gate=false;p.plat=null;
    if(n>1)pop(W/2,170,n>PSTAGES?'Überstunden! Abschnitt '+n:'Abschnitt '+n+' von '+PSTAGES+'!','#ffcf1f',40)},
  press(id){const p=G.p;if(id==='a'&&(p.on||p.coy>0)&&!p.gate){p.vy=-660;p.on=false;p.coy=0;beep(520,.08,'square',.04,300)}},
  release(id){if(id==='a'&&G.p.vy<-260)G.p.vy=-260},
  bump(s){const p=G.p;s.bump=.15;beep(180,.06,'square',.05);
    if(s.k==='box'&&!s.used){s.used=true;
      if(Math.random()<.3||!p.S.coffee){p.S.coffee=1;p.S.items.push({x:s.x+17,y:s.y-22,k:'coffee'});pop(s.x+17-p.cam,s.y-30,'Kaffee!','#ffe9a0',20)}
      else{addPts(10);pop(s.x+17-p.cam,s.y-30,'+10 Dichtung','#7dff9b',20);burst(s.x+17,s.y-10,'#cfe0e3',8)}}},
  update(dt){
    const p=G.p,S=p.S;if(p.done)return;
    for(const s of S.solids){if(s.bump)s.bump=Math.max(0,s.bump-dt);
      if(s.mv){const ox=s.x;s.x+=s.mv.dir*s.mv.sp*dt;if(s.x<s.mv.a||s.x>s.mv.b){s.mv.dir*=-1;s.x=Math.max(s.mv.a,Math.min(s.mv.b,s.x))}s.dx=s.x-ox}}
    if(p.gate){p.vx=120;p.x+=p.vx*dt;p.run+=dt*14;p.face=1;p.gateT-=dt;if(p.gateT<=0)this.stage(p.stage+1);return}
    const mv=(inp.right?1:0)-(inp.left?1:0);
    p.vx+=((mv*270)-p.vx)*Math.min(1,dt*(p.on?12:5));if(mv){p.face=mv;p.run+=dt*14}
    if(p.on&&p.plat&&p.plat.mv)p.x+=p.plat.dx||0;
    p.x=Math.max(20,p.x+p.vx*dt);
    for(const s of S.solids){if(s.oneway)continue;if(p.x+PWH>s.x&&p.x-PWH<s.x+s.w&&p.y-PH<s.y+s.h&&p.y>s.y+2){if(p.x<s.x+s.w/2)p.x=s.x-PWH;else p.x=s.x+s.w+PWH;p.vx=0}}
    const oy=p.y;p.vy=Math.min(900,p.vy+1500*dt);p.y+=p.vy*dt;const wasOn=p.on;p.on=false;p.plat=null;
    for(const s of S.solids){if(!(p.x+PWH>s.x&&p.x-PWH<s.x+s.w))continue;
      if(p.vy>=0&&oy<=s.y+.5&&p.y>=s.y){p.y=s.y;p.vy=0;p.on=true;p.plat=s;if(s.k==='ground')p.check=Math.max(s.x+30,Math.min(s.x+s.w-30,p.x))}
      else if(p.vy<0&&!s.oneway&&oy-PH>=s.y+s.h-.5&&p.y-PH<s.y+s.h){p.y=s.y+s.h+PH;p.vy=0;this.bump(s)}}
    if(wasOn&&!p.on&&p.vy>=0)p.coy=.1;p.coy=Math.max(0,p.coy-dt);
    if(p.y>620){if(G.inv<=0)hurt('In die Schlammgrube gefallen!');if(G.lives>0){p.x=p.check;p.y=PGY;p.vy=0;p.on=true;G.inv=Math.max(G.inv,1.2)}}
    for(const r of S.rats){if(!r.alive)continue;const nx=r.x+r.vx*dt;
      const blocked=S.solids.some(s=>s.k==='pipe'&&nx+16>s.x&&nx-16<s.x+s.w)||!S.solids.some(s=>s.k==='ground'&&nx>s.x+10&&nx<s.x+s.w-10);
      if(blocked)r.vx*=-1;else r.x=nx;
      if(Math.abs(r.x-p.x)<28&&p.y>PGY-34&&p.y-PH<PGY){
        if(p.vy>0&&oy<PGY-14){r.alive=false;p.vy=-430;addPts(10);pop(r.x-p.cam,PGY-60,'+10 Ratte','#7dff9b',22);burst(r.x,PGY-10,'#a7a7a7');beep(300,.1,'square',.05,-150)}
        else hurt('Von der Ratte gebissen!')}}
    for(const g of S.gas){const gy=g.y+Math.sin(tclock*1.5+g.ph)*50;if(Math.abs(g.x-p.x)<40&&Math.abs(gy-(p.y-36))<44)hurt('Faulgas! Puh!')}
    for(const it of S.items)if(!it.got&&Math.abs(it.x-p.x)<22&&Math.abs(it.y-(p.y-36))<40){it.got=1;
      if(it.k==='duck'){addPts(100);pop(it.x-p.cam,it.y-20,'+100 Entchen!','#ffe14d');SFX.bonus()}
      else if(it.k==='coffee'){if(G.lives<3){G.lives++;pop(it.x-p.cam,it.y-20,'Kaffeepause! +1 Herz','#ffe9a0',22)}else{addPts(100);pop(it.x-p.cam,it.y-20,'+100 Kaffee','#ffe14d',22)}SFX.bonus()}
      else{addPts(10);beep(880,.05,'square',.03)}}
    for(const f of S.flags)if(!f.hit&&p.x>f.x){f.hit=true;p.check=f.x+20;pop(W/2,180,'Zwischenstation!','#7dff9b',30);SFX.reload()}
    p.nb-=dt;if(p.nb<=0){p.nb=rnd(5,9);G.flash=.8;beep(60,.5,'sawtooth',.06,-30)}
    p.cam+=((Math.max(0,Math.min(S.len+300-W,p.x-320)))-p.cam)*Math.min(1,dt*6);
    if(p.x>S.len){p.gate=true;p.gateT=1.6;
      if(p.stage===PSTAGES){addPts(100);pop(W/2,180,'Hauptpumpe läuft wieder! +100','#7dff9b',34);burst(S.len+60,PGY-60,'#7dff9b',30)}
      else{addPts(50);pop(W/2,180,'Abschnitt '+p.stage+' geschafft! +50','#7dff9b',34)}SFX.win()}
  },
  draw(){
    const p=G.p,S=p.S,th=G.L.th,cam=p.cam;
    drawSky(th,cam);drawHills(th,cam,330,30);
    for(let i=0;i<14;i++){const x=i*520-cam*.5;if(x<-260||x>W+200)continue;ctx.fillStyle='#4a5868';ctx.beginPath();ctx.ellipse(x+60,360,26,58,0,0,7);ctx.fill();ctx.fillRect(x+120,330,110,90);ctx.fillStyle='#ffd76a';ctx.fillRect(x+134,346,14,10);ctx.fillRect(x+170,346,14,10)}
    ctx.save();ctx.translate(-cam,0);
    ctx.fillStyle='#4d3a22';ctx.fillRect(cam-10,520,W+20,30);
    for(const s of S.solids){if(s.x+s.w<cam-60||s.x>cam+W+60)continue;const by=s.y-(s.bump?Math.sin(s.bump/.15*Math.PI)*8:0);
      if(s.k==='ground'){ctx.fillStyle='#596870';ctx.fillRect(s.x,s.y,s.w,80);ctx.fillStyle='#8f989c';ctx.fillRect(s.x,s.y,s.w,8);ctx.fillStyle='#ffcf1f';for(let x=s.x;x<s.x+s.w-20;x+=40)ctx.fillRect(x,s.y+8,20,4)}
      else if(s.k==='pipe'){ctx.fillStyle='#3f6f8f';ctx.fillRect(s.x+4,s.y+14,s.w-8,s.h-14);ctx.fillStyle='#5f93b5';ctx.fillRect(s.x+10,s.y+14,8,s.h-14);
        ctx.fillStyle='#2f5f7f';rr(s.x-2,s.y,s.w+4,18,4);ctx.fill();ctx.fillStyle='#cfd8dc';for(let k=0;k<4;k++){ctx.beginPath();ctx.arc(s.x+6+k*(s.w-12)/3,s.y+9,2.5,0,7);ctx.fill()}
        ctx.fillStyle='#ffcf1f';ctx.fillRect(s.x+4,s.y+s.h-30,s.w-8,5)}
      else if(s.k==='brick'){ctx.fillStyle='#8a5f33';ctx.fillRect(s.x,by,s.w,s.h);ctx.fillStyle='#b8874f';ctx.fillRect(s.x+2,by+2,s.w-4,s.h-4);ctx.strokeStyle='#8a5f33';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(s.x+2,by+17);ctx.lineTo(s.x+s.w-2,by+17);ctx.moveTo(s.x+17,by+2);ctx.lineTo(s.x+17,by+32);ctx.stroke()}
      else if(s.k==='box'){if(s.used){ctx.fillStyle='#6d777c';ctx.fillRect(s.x,by,s.w,s.h);ctx.fillStyle='#596870';ctx.fillRect(s.x+3,by+3,s.w-6,s.h-6)}
        else{ctx.fillStyle='#c8322b';ctx.fillRect(s.x,by,s.w,s.h);ctx.fillStyle='#e0493f';ctx.fillRect(s.x+2,by+2,s.w-4,6);ctx.fillStyle='#5a5f63';ctx.fillRect(s.x+10,by-3,14,5);
          ctx.save();ctx.translate(s.x+17,by+19);ctx.rotate(-.7+Math.sin(tclock*4)*.15);ctx.fillStyle='#fff';ctx.fillRect(-2,-9,4,16);ctx.beginPath();ctx.arc(0,-9,5,0,7);ctx.fill();ctx.fillStyle='#c8322b';ctx.fillRect(-1.5,-15,3,6);ctx.restore()}}
      else if(s.k==='plat'){ctx.fillStyle='#6e7b83';ctx.fillRect(s.x,s.y,s.w,10);ctx.fillStyle='#9aa7ae';ctx.fillRect(s.x,s.y,s.w,3);ctx.strokeStyle='#ffcf1f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(s.x,s.y+12);ctx.lineTo(s.x+s.w,s.y+12);ctx.stroke();
        if(s.mv){ctx.fillStyle='#ffcf1f';ctx.beginPath();ctx.moveTo(s.x+s.w/2-8,s.y+22);ctx.lineTo(s.x+s.w/2+8,s.y+22);ctx.lineTo(s.x+s.w/2,s.y+30);ctx.fill()}}}
    for(const f of S.flags){ctx.fillStyle='#d8d8d8';ctx.fillRect(f.x,PGY-110,4,110);ctx.fillStyle=f.hit?'#38d66b':'#ff9f1a';ctx.beginPath();ctx.moveTo(f.x+4,PGY-110);ctx.lineTo(f.x+44,PGY-96);ctx.lineTo(f.x+4,PGY-82);ctx.fill()}
    for(const it of S.items)if(!it.got){if(it.k==='duck')drawDuck({x:it.x,y:it.y,vx:1});
      else if(it.k==='coffee'){const y=it.y+Math.sin(tclock*4)*3;ctx.fillStyle='#fff';rr(it.x-10,y-10,20,20,4);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(it.x+11,y,5,-1.2,1.2);ctx.stroke();ctx.fillStyle='#6b4423';ctx.fillRect(it.x-7,y-8,14,4);
        ctx.strokeStyle='#ffffffaa';ctx.lineWidth=2;for(let k=-1;k<=1;k+=2){ctx.beginPath();ctx.moveTo(it.x+k*4,y-14);ctx.quadraticCurveTo(it.x+k*4+4,y-20,it.x+k*4,y-26);ctx.stroke()}}
      else drawSeal(it.x,it.y,8)}
    for(const r of S.rats)if(r.alive)drawRat({x:r.x,y:PGY-8,vx:r.vx});
    for(const g of S.gas){const gy=g.y+Math.sin(tclock*1.5+g.ph)*50;ctx.fillStyle='#9acb6a88';for(let k=0;k<5;k++){ctx.beginPath();ctx.arc(g.x+Math.cos(k*1.3+tclock)*18,gy+Math.sin(k*1.7+tclock)*12,22,0,7);ctx.fill()}}
    const E=S.len;
    if(p.stage!==PSTAGES){ctx.fillStyle='#2b3840';ctx.fillRect(E,PGY-170,12,170);ctx.fillRect(E+110,PGY-170,12,170);ctx.fillStyle='#1e6b3a';rr(E-10,PGY-200,142,36,6);ctx.fill();
      ctx.fillStyle='#fff';ctx.font='800 14px Nunito,sans-serif';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillText(p.stage>PSTAGES?'Überstunde '+(p.stage-PSTAGES):'Schieber '+p.stage,E+61,PGY-177);
      ctx.fillStyle='#ffcf1f';ctx.fillRect(E+12,PGY-120+Math.sin(tclock*2)*40,98,8)}
    else{ctx.save();ctx.translate(E+60,PGY);ctx.scale(1.4,1.4);drawPump({x:0,y:0,s:1,broken:p.gate?null:'gross',hp:6,t:3,rot:tclock*(p.gate?9:1),shake:0,ok:0});ctx.restore();
      ctx.fillStyle='#fff';ctx.font='800 15px Nunito,sans-serif';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillText('Hauptpumpe Krummenohl',E+60,PGY-200)}
    if(G.inv>0&&Math.sin(tclock*30)>0)ctx.globalAlpha=.4;
    drawDirkS(p.x,p.y,.62,{face:p.face,run:(p.on||p.gate)&&Math.abs(p.vx)>30?p.run:0});ctx.globalAlpha=1;
    drawParts();
    ctx.restore();
    drawWeather(th);
  },
  hud(){const p=G.p;return{label:p.stage>PSTAGES?'Überstunden, Abschnitt '+p.stage:'Abschnitt '+p.stage+' von '+PSTAGES+(p.stage===PSTAGES?': zur Hauptpumpe':''),frac:Math.min(1,p.x/p.S.len),good:1}}
};
