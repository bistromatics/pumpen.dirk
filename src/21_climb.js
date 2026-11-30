/* ---------- Level 3: Hochklettern, Fässern ausweichen ---------- */
const CF=[515,430,345,260,175];
const CLAD=[[0,300],[0,780],[1,180],[1,620],[2,430],[2,830],[3,240],[3,520]]; // [unteres Stockwerk, x]
MODES.climb={
  lives:true,survive:true,bonus:()=>0,btns:['left','right','up','down','a'],aLabel:'Springen',
  init(){G.c={round:1,vx:660,barrels:[],next:1.5};this.reset()},
  reset(){const c=G.c;Object.assign(c,{x:260,y:CF[0],fl:0,st:'walk',vy:0,face:1,run:0,
    items:[0,1,2,3,4].map(fl=>({k:'seal',x:rnd(120,840),fl})).concat([{k:'seal',x:rnd(120,840),fl:rnd(0,4)|0},{k:'duck',x:rnd(100,860),fl:1+(Math.random()*3|0)}])})},
  nextRound(){const c=G.c;c.round++;c.vx=[660,790,420][(c.round-1)%3];c.barrels=[];c.next=1.2;this.reset();
    pop(W/2,170,'Schieber '+c.round+'! Die Fässer werden wilder.','#ffcf1f',30);SFX.reload()},
  press(id){const c=G.c;if(id==='a'&&c.st==='walk'){c.st='jump';c.vy=-340;beep(500,.08,'square',.04,300)}},
  update(dt){
    const c=G.c,prog=Math.min(1,G.time/G.L.time),rnd2=c.round-1;
    const lad=fl=>CLAD.find(l=>l[0]===fl&&Math.abs(l[1]-c.x)<18);
    if(c.st==='walk'||c.st==='jump'){
      const mv=(inp.right?1:0)-(inp.left?1:0);c.x+=mv*155*dt;if(mv){c.face=mv;c.run+=dt*14}c.x=Math.max(30,Math.min(930,c.x));
      if(c.st==='walk'){
        if(inp.up){const l=lad(c.fl);if(l){c.st='climb';c.x=l[1];c.ladFrom=c.fl}}
        else if(inp.down&&c.fl>0){const l=lad(c.fl-1);if(l){c.st='climb';c.x=l[1];c.ladFrom=c.fl-1}}
      }else{c.vy+=1000*dt;c.y+=c.vy*dt;if(c.y>=CF[c.fl]){c.y=CF[c.fl];c.st='walk'}}
    }else if(c.st==='climb'){
      const lo=CF[c.ladFrom],hi=CF[c.ladFrom+1];const v=(inp.down?1:0)-(inp.up?1:0);c.y+=v*115*dt;
      if(c.y<=hi){c.y=hi;c.fl=c.ladFrom+1;c.st='walk'}else if(c.y>=lo){c.y=lo;c.fl=c.ladFrom;c.st='walk'}
    }
    c.next-=dt;if(c.next<=0){c.next=rnd(1.7,2.6)*(1-prog*.3)*Math.pow(.85,rnd2);c.barrels.push({x:150,y:CF[4]-13,fl:4,dir:1,vy:0,fall:false,rot:0})}
    const bs=(150+prog*60)*(1+rnd2*.15);
    for(const b of c.barrels){
      if(b.fall){b.vy+=900*dt;b.y+=b.vy*dt;b.x+=b.dir*30*dt;const ty=CF[b.fl]-13;if(b.y>=ty){b.y=ty;b.fall=false;b.dir*=-1;b.vy=0}}
      else{const ox=b.x;b.x+=b.dir*bs*dt;b.rot+=b.dir*dt*10;
        if(rnd2>0&&b.fl>0)for(const l of CLAD)if(l[0]===b.fl-1&&(ox-l[1])*(b.x-l[1])<=0&&Math.random()<.25+rnd2*.1){b.x=l[1];b.fl--;b.fall=true;b.vy=40;b.dir*=Math.random()<.5?1:-1;break}
        if((b.dir>0&&b.x>915)||(b.dir<0&&b.x<45)){if(b.fl===0)b.dead=1;else{b.fl--;b.fall=true}}}
      const hit=Math.abs(b.x-c.x)<20&&c.y>b.y-13&&c.y-58<b.y+13;
      if(hit&&!b.dead){if(hurt('Vom Schlammfass erwischt!')){b.dead=1;burst(b.x,b.y,'#6b4a2a')}}
      if(!hit&&!b.jumped&&c.st==='jump'&&c.fl===b.fl&&Math.abs(b.x-c.x)<16&&c.y<b.y-10){b.jumped=1;addPts(10);pop(c.x,c.y-80,'+10 Drübergesprungen','#7dff9b',20)}
    }
    c.barrels=c.barrels.filter(b=>!b.dead&&b.x>-30&&b.x<990);
    for(const it of c.items){if(!it.got&&it.fl===c.fl&&Math.abs(it.x-c.x)<20&&c.st!=='climb'){it.got=1;if(it.k==='duck'){addPts(100);pop(it.x,c.y-80,'+100 Entchen!','#ffe14d');SFX.bonus()}else{addPts(10);pop(it.x,c.y-80,'+10','#7dff9b',22);beep(880,.06,'square',.04)}}}
    if(c.fl===4&&c.st==='walk'&&Math.abs(c.x-c.vx)<30){addPts(50);pop(c.vx,120,'Schieber zu! +50','#7dff9b',26);burst(c.vx,CF[4]-80,'#7dff9b',20);SFX.win();this.nextRound()}
  },
  draw(){
    const c=G.c,th=G.L.th;
    drawSky(th);drawHills(th,0,250,20);
    // Betonfassade
    ctx.fillStyle='#c6c0b2';ctx.fillRect(20,120,920,420);ctx.fillStyle='#b5ae9f';for(let y=130;y<540;y+=30)ctx.fillRect(20,y,920,2);
    ctx.fillStyle='#8c9aa3';for(let i=0;i<6;i++)ctx.fillRect(60+i*150,190,60,30);
    // Leitern
    for(const l of CLAD){const y1=CF[l[0]],y2=CF[l[0]+1];ctx.strokeStyle='#5d6a72';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(l[1]-12,y1);ctx.lineTo(l[1]-12,y2-4);ctx.moveTo(l[1]+12,y1);ctx.lineTo(l[1]+12,y2-4);ctx.stroke();
      ctx.lineWidth=3;for(let y=y1-10;y>y2;y-=14){ctx.beginPath();ctx.moveTo(l[1]-12,y);ctx.lineTo(l[1]+12,y);ctx.stroke()}}
    // Gitterrost-Stockwerke
    for(let i=0;i<5;i++){const y=CF[i];ctx.fillStyle='#6e7b83';ctx.fillRect(30,y,900,10);ctx.fillStyle='#9aa7ae';ctx.fillRect(30,y,900,3);
      ctx.strokeStyle='#ffcf1f';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(30,y-34);ctx.lineTo(930,y-34);ctx.stroke();ctx.lineWidth=2;for(let x=30;x<=930;x+=60){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-34);ctx.stroke()}}
    // Schlammbehälter oben links
    ctx.fillStyle='#7b8a5a';rr(40,80,110,CF[4]-80,14);ctx.fill();ctx.fillStyle='#5d6b40';ctx.fillRect(40,100,110,10);
    ctx.fillStyle='#4d3a22';ctx.beginPath();ctx.ellipse(95,86,50,10,0,0,7);ctx.fill();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(80,125,9,0,7);ctx.arc(112,125,9,0,7);ctx.fill();ctx.fillStyle='#111';ctx.beginPath();ctx.arc(83,127,4,0,7);ctx.arc(115,127,4,0,7);ctx.fill();
    ctx.strokeStyle='#111';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(70,112);ctx.lineTo(90,118);ctx.moveTo(122,112);ctx.lineTo(102,118);ctx.stroke();ctx.beginPath();ctx.arc(96,152,10,3.6,5.8);ctx.stroke();
    // Schieber oben rechts
    ctx.fillStyle='#596870';ctx.fillRect(c.vx-8,CF[4]-80,16,80);ctx.save();ctx.translate(c.vx,CF[4]-82);ctx.rotate(tclock*(G.done?6:0));ctx.strokeStyle='#c8322b';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,18,0,7);ctx.stroke();ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(18,0);ctx.moveTo(0,-18);ctx.lineTo(0,18);ctx.stroke();ctx.restore();
    if(!G.done){ctx.fillStyle=Math.sin(tclock*8)>0?'#ff3b30':'#7a1a15';ctx.beginPath();ctx.arc(c.vx+30,CF[4]-70,7,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 13px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('Ziel',c.vx,CF[4]-108)}
    for(const it of c.items)if(!it.got){if(it.k==='duck')drawDuck({x:it.x,y:CF[it.fl]-10,vx:1});else drawSeal(it.x,CF[it.fl]-16,8)}
    for(const b of c.barrels){ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.rot);ctx.fillStyle='#6b4a2a';ctx.beginPath();ctx.arc(0,0,13,0,7);ctx.fill();ctx.strokeStyle='#3e2a16';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,9,0,7);ctx.moveTo(-13,0);ctx.lineTo(13,0);ctx.stroke();ctx.restore()}
    if(G.inv>0&&Math.sin(tclock*30)>0)ctx.globalAlpha=.4;
    drawDirkS(c.x,c.y,.6,{face:c.face,run:c.st==='walk'&&(inp.left||inp.right)?c.run:0,climb:c.st==='climb'});ctx.globalAlpha=1;
    drawParts();
  },
  hud(){return{label:'Schieber '+G.c.round+': hoch zum Ziel',frac:G.c.fl/4,good:1,text:'Etage '+(G.c.fl+1)+'/5'}}
};
