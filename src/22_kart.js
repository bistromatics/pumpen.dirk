/* ---------- Level 4: Rennfahrt zum nächsten Notfall ---------- */
const RL=250,RR=710;
MODES.kart={
  survive:true,lives:true,btns:['left','right'],
  init(){G.k={x:480,tx:null,sp:300,dist:0,objs:[],next:.6,spin:0,boost:0,drag:false}},
  down(p){G.k.tx=p.x;G.k.drag=true},move(p,held){if(held||G.k.drag)G.k.tx=p.x},up(){G.k.tx=null;G.k.drag=false},
  update(dt){
    const k=G.k,prog=1-G.time/G.L.time;
    k.spin=Math.max(0,k.spin-dt);k.boost=Math.max(0,k.boost-dt);
    const base=300+prog*220;k.sp+=((k.boost?base*1.5:k.spin?base*.45:base)-k.sp)*Math.min(1,dt*3);
    k.dist+=k.sp*dt;
    let steer=(inp.right?1:0)-(inp.left?1:0);
    if(k.tx!=null&&!steer)steer=Math.max(-1,Math.min(1,(k.tx-k.x)/40));
    if(k.spin)steer=Math.sin(tclock*20)*.6;
    k.x+=steer*360*dt;
    if(k.x<RL+22||k.x>RR-22){k.x=Math.max(RL+22,Math.min(RR-22,k.x));k.sp*=1-dt*2;if(Math.random()<dt*20)G.parts.push({x:k.x,y:470,vx:rnd(-60,60),vy:rnd(40,100),g:0,life:.6,col:'#7a6a4a',r:rnd(2,4)})}
    k.next-=dt;
    if(k.next<=0){k.next=rnd(.45,.85)*(1-prog*.35);const r=Math.random(),lane=RL+40+Math.floor(Math.random()*4)*((RR-RL-80)/3);
      let o;
      if(r<.32)o={k:'van',w:44,h:74,vs:.55+Math.random()*.2};
      else if(r<.47)o={k:'tractor',w:62,h:80,vs:.3};
      else if(r<.62)o={k:'cone',w:34,h:30,vs:0};
      else if(r<.74)o={k:'puddle',w:70,h:40,vs:0};
      else if(r<.88)o={k:'box',w:30,h:26,vs:0};
      else if(r<.95)o={k:'boost',w:40,h:40,vs:0};
      else o={k:'duck',w:30,h:26,vs:0};
      o.x=lane+rnd(-10,10);o.y=-60;k.objs.push(o)}
    for(const o of k.objs){
      o.y+=k.sp*(1-o.vs)*dt;
      const hit=Math.abs(o.x-k.x)<(o.w/2+18)&&Math.abs(o.y-440)<(o.h/2+30);
      if(hit&&!o.hit){o.hit=1;
        if(o.k==='van'||o.k==='tractor'||o.k==='cone'){if(hurt(o.k==='cone'?'Baustelle übersehen!':'Rumms!')){k.sp*=.4;k.spin=.5;burst(k.x,420,'#ffcf1f')}}
        else if(o.k==='puddle'){k.spin=.9;pop(k.x,380,'Rutschig!','#8fd0ef',22);beep(200,.3,'sine',.05,-100)}
        else if(o.k==='box'){o.dead=1;addPts(10);pop(k.x,380,'+10 Werkzeug','#7dff9b',22);beep(880,.06,'square',.04)}
        else if(o.k==='boost'){o.dead=1;k.boost=2;pop(k.x,380,'Turbo!','#ffe14d',26);SFX.reload()}
        else if(o.k==='duck'){o.dead=1;addPts(100);pop(k.x,380,'+100 Entchen!','#ffe14d');SFX.bonus()}}
      if((o.k==='van'||o.k==='tractor')&&!o.hit&&!o.passed&&o.y>500){o.passed=1;addPts(10);pop(o.x,480,'+10 Überholt','#7dff9b',20)}
    }
    k.objs=k.objs.filter(o=>!o.dead&&o.y<620);
  },
  draw(){
    const k=G.k,th=G.L.th,off=k.dist;
    ctx.fillStyle=th.ground;ctx.fillRect(0,0,W,H);
    // Bäume, Schilder am Rand
    for(let i=0;i<14;i++){const y=((i*90+off)%1260)-100,x=i%2?RL-70-(i*37)%140:RR+70+(i*53)%140;ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(x+6,y+8,26,14,0,0,7);ctx.fill();ctx.fillStyle=th.tree;ctx.beginPath();ctx.arc(x,y,24,0,7);ctx.fill();ctx.fillStyle='#ffffff22';ctx.beginPath();ctx.arc(x-8,y-8,10,0,7);ctx.fill()}
    const sy=((off*.999)%1600)-200;ctx.fillStyle='#1e6b3a';rr(RR+20,sy,150,54,6);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#fff';ctx.font='800 13px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('Kläranlage Lehmbach',RR+95,sy+22);ctx.fillText(Math.max(1,Math.ceil(G.time/4))+' km',RR+95,sy+42);
    // Straße
    ctx.fillStyle='#4a4f54';ctx.fillRect(RL,0,RR-RL,H);ctx.fillStyle='#e8ecee';ctx.fillRect(RL,0,6,H);ctx.fillRect(RR-6,0,6,H);
    ctx.fillStyle='#ffcf1f';for(let l=1;l<4;l++){const x=RL+l*(RR-RL)/4;for(let y=(off%60)-60;y<H;y+=60)ctx.fillRect(x-3,y,6,30)}
    ctx.fillStyle='#ffffff10';for(let y=(off*.5%120)-120;y<H;y+=120)ctx.fillRect(RL,y,RR-RL,4);
    for(const o of k.objs){ctx.save();ctx.translate(o.x,o.y);
      if(o.k==='van'){ctx.fillStyle='#0004';ctx.fillRect(-20,-32,44,74);ctx.fillStyle='#f4f6f7';rr(-22,-37,44,74,8);ctx.fill();ctx.fillStyle='#2c5fae';ctx.fillRect(-22,-5,44,8);ctx.fillStyle='#2b3840';ctx.fillRect(-17,-30,34,14);ctx.fillStyle='#ff9f1a';ctx.fillRect(-12,-37,24,5)}
      else if(o.k==='tractor'){ctx.fillStyle='#1b1b1b';ctx.fillRect(-32,10,14,30);ctx.fillRect(18,10,14,30);ctx.fillRect(-26,-36,10,18);ctx.fillRect(16,-36,10,18);ctx.fillStyle='#3a8a3a';rr(-20,-40,40,80,6);ctx.fill();ctx.fillStyle='#2b3840';ctx.fillRect(-14,4,28,22)}
      else if(o.k==='cone'){ctx.fillStyle='#ff6a00';ctx.beginPath();ctx.moveTo(-14,12);ctx.lineTo(0,-16);ctx.lineTo(14,12);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(-8,-2,16,4);ctx.fillStyle='#ff6a00';ctx.fillRect(-26,10,52,6);ctx.fillStyle='#fff';ctx.fillRect(-20,10,8,6);ctx.fillRect(0,10,8,6)}
      else if(o.k==='puddle'){ctx.fillStyle='#6f9fc0aa';ctx.beginPath();ctx.ellipse(0,0,35,18,0,0,7);ctx.fill();ctx.strokeStyle='#ffffff66';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(-6,-3,14,6,0,0,7);ctx.stroke()}
      else if(o.k==='box'){ctx.fillStyle='#c8322b';rr(-15,-11,30,22,4);ctx.fill();ctx.fillStyle='#5a5f63';ctx.fillRect(-7,-16,14,5)}
      else if(o.k==='boost'){ctx.fillStyle='#ffcf1f';for(let i=0;i<2;i++){ctx.beginPath();ctx.moveTo(-16,8-i*16);ctx.lineTo(0,-6-i*16);ctx.lineTo(16,8-i*16);ctx.lineTo(16,14-i*16);ctx.lineTo(0,0-i*16);ctx.lineTo(-16,14-i*16);ctx.fill()}}
      else if(o.k==='duck'){ctx.restore();drawDuck({x:o.x,y:o.y,vx:1});continue}
      ctx.restore()}
    // Dirks Einsatzwagen
    ctx.save();ctx.translate(k.x,440);ctx.rotate(k.spin?Math.sin(tclock*25)*.4:((inp.right?1:0)-(inp.left?1:0))*.08);
    if(G.inv>0&&Math.sin(tclock*30)>0)ctx.globalAlpha=.4;
    ctx.fillStyle='#0005';ctx.fillRect(-22,-32,48,72);
    ctx.fillStyle='#1b1b1b';ctx.fillRect(-27,-26,8,16);ctx.fillRect(19,-26,8,16);ctx.fillRect(-27,14,8,16);ctx.fillRect(19,14,8,16);
    ctx.fillStyle='#ff9f1a';rr(-22,-38,44,76,9);ctx.fill();ctx.fillStyle='#f4f6f7';ctx.fillRect(-22,-4,44,10);
    ctx.fillStyle='#2b3840';rr(-16,-30,32,16,4);ctx.fill();
    ctx.fillStyle=HAIR;ctx.beginPath();ctx.arc(0,-6,0,0,7);ctx.fill();
    ctx.fillStyle=Math.sin(tclock*12)>0?'#3a7bff':'#ff3b30';ctx.fillRect(-12,-40,10,5);ctx.fillStyle=Math.sin(tclock*12)>0?'#ff3b30':'#3a7bff';ctx.fillRect(2,-40,10,5);
    ctx.fillStyle='#1b1b10';ctx.font='800 9px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('DIRK',0,3);
    if(k.boost){ctx.fillStyle='#ffcf1f';ctx.beginPath();ctx.moveTo(-10,40);ctx.lineTo(0,62+Math.random()*12);ctx.lineTo(10,40);ctx.fill()}
    ctx.restore();ctx.globalAlpha=1;
    drawParts();drawWeather(th);
  },
  hud(){return{label:'Bis zur Kläranlage Lehmbach',frac:1-G.time/G.L.time,good:1}}
};
