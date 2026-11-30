/* ---------- Level 10: Jump-and-Run-Finale ---------- */
const PGY=470,PEND=3900;
const PGROUND=[[0,700],[800,1350],[1450,1700],[1830,2400],[2520,2900],[3000,3300],[3420,4100]];
const PPLAT=[[520,370,120],[1000,360,140],[1180,280,110],[1560,350,100],[1900,360,120],[2080,280,120],[2260,200,110],[2650,340,130],[3100,350,100],[3550,360,140]];
MODES.plat={
  lives:true,btns:['left','right','a'],aLabel:'Springen',
  init(){const p={x:80,y:PGY,vx:0,vy:0,on:true,face:1,run:0,cam:0,check:80,coy:0,done:false,nb:rnd(4,7),
    rats:[[900,800,1350],[1300,1000,1350],[1950,1830,2400],[2200,1830,2400],[2700,2520,2900],[3150,3000,3300],[3650,3420,3800]].map(([x,a,b])=>({x,a,b,vx:-70,alive:true})),
    gas:[[1250,180],[2150,140],[2780,220],[3350,200]].map(([x,y])=>({x,y,ph:Math.random()*6})),
    items:[]};
    for(const[a,b]of PGROUND)for(let x=a+60;x<b-40;x+=110)p.items.push({x,y:PGY-40,k:'seal'});
    for(const[x,y,w]of PPLAT)p.items.push({x:x+w/2,y:y-34,k:'seal'});
    p.items.push({x:2315,y:160,k:'duck'});
    G.p=p},
  press(id){const p=G.p;if(id==='a'&&(p.on||p.coy>0)){p.vy=-640;p.on=false;p.coy=0;beep(520,.08,'square',.04,300)}},
  release(id){if(id==='a'&&G.p.vy<-250)G.p.vy=-250},
  solid(x,y0,y1){ // Boden unter Füßen zwischen y0 und y1 finden
    for(const[a,b]of PGROUND)if(x>a-6&&x<b+6&&y0<=PGY&&y1>=PGY)return PGY;
    for(const[px,py,w]of PPLAT)if(x>px-6&&x<px+w+6&&y0<=py&&y1>=py)return py;
    return null},
  update(dt){
    const p=G.p;if(p.done)return;
    const mv=(inp.right?1:0)-(inp.left?1:0);
    p.vx+=((mv*260)-p.vx)*Math.min(1,dt*(p.on?12:5));if(mv){p.face=mv;p.run+=dt*14}
    p.x=Math.max(20,Math.min(PEND+60,p.x+p.vx*dt));
    const oy=p.y;p.vy=Math.min(900,p.vy+1500*dt);p.y+=p.vy*dt;
    if(p.vy>=0){const g=this.solid(p.x,oy,p.y);if(g!=null){p.y=g;p.vy=0;if(!p.on&&g===PGY)p.check=p.x;p.on=true}else{if(p.on)p.coy=.1;p.on=false}}
    p.coy=Math.max(0,p.coy-dt);
    if(p.y>600){if(hurt('In die Schlammgrube gefallen!')&&G.lives>0){p.x=p.check;p.y=PGY;p.vy=0;p.on=true}}
    for(const r of p.rats){if(!r.alive)continue;r.x+=r.vx*dt;if(r.x<r.a+20||r.x>r.b-20)r.vx*=-1;
      if(Math.abs(r.x-p.x)<30&&p.y>PGY-36&&p.y<PGY+10){
        if(p.vy>0&&oy<PGY-12){r.alive=false;p.vy=-420;addPts(10);pop(r.x-p.cam,PGY-60,'+10 Ratte','#7dff9b',22);burst(r.x,PGY-10,'#a7a7a7');beep(300,.1,'square',.05,-150)}
        else hurt('Von der Ratte gebissen!')}}
    for(const g of p.gas){const gy=g.y+Math.sin(tclock*1.5+g.ph)*50;if(Math.abs(g.x-p.x)<42&&Math.abs(gy-(p.y-40))<46)hurt('Faulgas! Puh!')}
    for(const it of p.items)if(!it.got&&Math.abs(it.x-p.x)<22&&Math.abs(it.y-(p.y-40))<40){it.got=1;if(it.k==='duck'){addPts(100);pop(it.x-p.cam,it.y-20,'+100 Entchen!','#ffe14d');SFX.bonus()}else{addPts(10);beep(880,.05,'square',.03)}}
    p.nb-=dt;if(p.nb<=0){p.nb=rnd(5,9);G.flash=.8;beep(60,.5,'sawtooth',.06,-30)}
    p.cam+=((Math.max(0,Math.min(PEND+200-W,p.x-320)))-p.cam)*Math.min(1,dt*6);
    if(p.x>PEND-20){p.done=true;addPts(10);pop(W/2,180,'Hauptpumpe läuft wieder!','#7dff9b',34);burst(PEND,PGY-60,'#7dff9b',30);win(Math.round(G.time))}
  },
  draw(){
    const p=G.p,th=G.L.th,cam=p.cam;
    drawSky(th,cam);drawHills(th,cam,330,30);
    for(let i=0;i<9;i++){const x=i*520-cam*.5;if(x<-200||x>W+200)continue;ctx.fillStyle='#4a5868';ctx.beginPath();ctx.ellipse(x+60,360,26,58,0,0,7);ctx.fill();ctx.fillRect(x+120,330,110,90);ctx.fillStyle='#ffd76a';ctx.fillRect(x+134,346,14,10);ctx.fillRect(x+170,346,14,10)}
    ctx.save();ctx.translate(-cam,0);
    // Schlamm in den Gruben
    ctx.fillStyle='#4d3a22';ctx.fillRect(cam-10,520,W+20,30);
    for(const[a,b]of PGROUND){if(b<cam-50||a>cam+W+50)continue;ctx.fillStyle='#596870';ctx.fillRect(a,PGY,b-a,80);ctx.fillStyle='#8f989c';ctx.fillRect(a,PGY,b-a,8);ctx.fillStyle='#ffcf1f';for(let x=a;x<b;x+=40)ctx.fillRect(x,PGY+8,20,4)}
    for(const[x,y,w]of PPLAT){ctx.fillStyle='#6e7b83';ctx.fillRect(x,y,w,10);ctx.fillStyle='#9aa7ae';ctx.fillRect(x,y,w,3);ctx.strokeStyle='#ffcf1f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y-22);ctx.lineTo(x+w,y-22);ctx.stroke()}
    for(const it of p.items)if(!it.got){if(it.k==='duck')drawDuck({x:it.x,y:it.y,vx:1});else drawSeal(it.x,it.y,8)}
    for(const r of p.rats)if(r.alive)drawRat({x:r.x,y:PGY-8,vx:r.vx});
    for(const g of p.gas){const gy=g.y+Math.sin(tclock*1.5+g.ph)*50;ctx.fillStyle='#9acb6a88';for(let k=0;k<5;k++){ctx.beginPath();ctx.arc(g.x+Math.cos(k*1.3+tclock)*18,gy+Math.sin(k*1.7+tclock)*12,22,0,7);ctx.fill()}}
    // Hauptpumpe am Ende
    ctx.save();ctx.translate(PEND+30,PGY);ctx.scale(1.4,1.4);drawPump({x:0,y:0,s:1,broken:p.done?null:'gross',hp:6,t:3,rot:tclock*(p.done?9:1),shake:0,ok:0});ctx.restore();
    ctx.fillStyle='#fff';ctx.font='800 15px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('Hauptpumpe Engelskirchen',PEND+30,PGY-200);
    if(G.inv>0&&Math.sin(tclock*30)>0)ctx.globalAlpha=.4;
    drawDirkS(p.x,p.y,.62,{face:p.face,run:p.on&&Math.abs(p.vx)>30?p.run:0});ctx.globalAlpha=1;
    drawParts();
    ctx.restore();
    drawWeather(th);
  },
  hud(){return{label:'Weg zur Hauptpumpe',frac:G.p.x/PEND,good:1}}
};
