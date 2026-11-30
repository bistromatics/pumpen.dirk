/* ---------- Level 6: Die Kackhaufen-Invasion ---------- */
const POOCOL=['#8a5a2b','#7a4a22','#6b4423','#5a3a1c','#4d3218'];
function drawPoo(x,y,r,sc=1,col='#6b4423',frame=0){ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(r)*.3);ctx.scale(sc*(frame?1.08:1),sc*(frame?.92:1));ctx.fillStyle=col;
  ctx.beginPath();ctx.ellipse(0,6,11,5,0,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(0,0,8,4.5,0,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(0,-5,5,3.5,0,0,7);ctx.fill();
  ctx.beginPath();ctx.moveTo(-2,-8);ctx.quadraticCurveTo(1,-14,4,-11);ctx.lineTo(1,-7);ctx.fill();ctx.fillStyle='#ffffff30';ctx.beginPath();ctx.ellipse(-3,4,4,1.6,0,0,7);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-3,0,2.2,0,7);ctx.arc(3,0,2.2,0,7);ctx.fill();ctx.fillStyle='#111';ctx.beginPath();ctx.arc(-3+(frame?.6:-.6),.5,1.1,0,7);ctx.arc(3+(frame?.6:-.6),.5,1.1,0,7);ctx.fill();
  ctx.strokeStyle='#111';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-5,-3.5);ctx.lineTo(-1.5,-2.5);ctx.moveTo(5,-3.5);ctx.lineTo(1.5,-2.5);ctx.stroke();ctx.restore()}
const BUNK=['..####..','.######.','########','###..###','##....##'];
MODES.shoot={
  lives:true,endless:true,btns:['left','right','a'],aLabel:'Spritzen',
  init(){G.sh={x:480,tx:null,wave:0,shots:[],drops:[],cd:0,duck:null,nduck:10,stepT:0,frame:0,note:0,bunk:[]};
    for(const bx of[170,370,590,790])BUNK.forEach((row,r)=>[...row].forEach((ch,c)=>{if(ch==='#')G.sh.bunk.push({x:bx-32+c*8,y:404+r*8})}));
    this.wave()},
  wave(){const s=G.sh,rows=5,cols=9;s.inv=[];s.dx=1;s.stepT=.5;
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)s.inv.push({x:190+c*62,y:118+r*44+Math.min(s.wave,4)*18,r,alive:true});
    s.drop=1.5;s.total=s.inv.length},
  press(id){if(id==='a')this.fire()},
  fire(){const s=G.sh;if(s.shots.length>=1||s.cd>0)return;s.cd=.12;s.shots.push({x:s.x+22,y:470});beep(1400,.05,'triangle',.03,-600);
    for(let i=0;i<6;i++)G.parts.push({x:s.x+22,y:480,vx:rnd(-40,40),vy:-rnd(40,120),g:300,life:.4,col:'#bfe8f7',r:rnd(1.5,3)})},
  down(p){G.sh.tx=p.x},move(p,held){if(held)G.sh.tx=p.x},up(){G.sh.tx=null},
  update(dt){
    const s=G.sh;
    let mv=(inp.right?1:0)-(inp.left?1:0);if(s.tx!=null&&!mv)mv=Math.max(-1,Math.min(1,(s.tx-s.x)/30));
    s.x=Math.max(40,Math.min(910,s.x+mv*360*dt));
    s.cd-=dt;if(inp.a)this.fire();
    for(const b of s.shots)b.y-=760*dt;
    const alive=s.inv.filter(i=>i.alive),n=alive.length;
    // Marsch in Schritten, je weniger übrig, desto schneller
    s.stepT-=dt;
    if(s.stepT<=0&&n){s.stepT=Math.max(.04,.55*(n/s.total))*Math.pow(.88,s.wave);s.frame^=1;
      beep([98,87,78,73][s.note++%4],.09,'square',.06);
      let edge=false;for(const i of alive){if((s.dx>0&&i.x+12>928)||(s.dx<0&&i.x-12<32))edge=true}
      if(edge){s.dx*=-1;for(const i of alive)i.y+=18}else for(const i of alive)i.x+=s.dx*12}
    s.drop-=dt;if(s.drop<=0&&n){s.drop=rnd(.5,1.2)*(.4+.6*n/s.total)*Math.pow(.85,s.wave);const cols={};for(const i of alive){const k=Math.round(i.x);if(!cols[k]||cols[k].y<i.y)cols[k]=i}
      const cand=Object.values(cols);let i=cand[Math.floor(Math.random()*cand.length)];if(Math.random()<.4)i=cand.sort((a,b)=>Math.abs(a.x-s.x)-Math.abs(b.x-s.x))[0];s.drops.push({x:i.x,y:i.y+16,t:0})}
    for(const d of s.drops){d.y+=Math.min(420,220+s.wave*35)*dt;d.t+=dt}
    s.nduck-=dt;if(s.nduck<=0&&!s.duck){const dir=Math.random()<.5?1:-1;s.duck={x:dir>0?-30:W+30,vx:dir*150};s.nduck=rnd(14,20)}
    if(s.duck){s.duck.x+=s.duck.vx*dt;if(s.duck.x>W+40||s.duck.x<-40)s.duck=null}
    for(const b of s.shots){
      for(const i of alive)if(i.alive&&!b.dead&&Math.abs(b.x-i.x)<20&&Math.abs(b.y-i.y)<18){i.alive=false;b.dead=1;addPts(10);pop(i.x,i.y,'+10','#7dff9b',20);burst(i.x,i.y,POOCOL[i.r],14);burst(i.x,i.y,'#bfe8f7',8);beep(220,.12,'sawtooth',.05,-150)}
      if(s.duck&&!b.dead&&Math.abs(b.x-s.duck.x)<26&&Math.abs(b.y-86)<22){b.dead=1;addPts(100);pop(s.duck.x,100,'+100 Entchen!','#ffe14d');SFX.bonus();s.duck=null}
      for(const c of s.bunk)if(!b.dead&&!c.dead&&b.x>c.x-3&&b.x<c.x+11&&b.y>c.y&&b.y<c.y+8){c.dead=1;b.dead=1}
      for(const d of s.drops)if(!b.dead&&!d.dead&&Math.abs(b.x-d.x)<8&&Math.abs(b.y-d.y)<14){b.dead=1;d.dead=1;burst(d.x,d.y,'#8a5a2b',6)}
    }
    for(const d of s.drops){
      for(const c of s.bunk)if(!d.dead&&!c.dead&&d.x>c.x-3&&d.x<c.x+11&&d.y>c.y&&d.y<c.y+8){c.dead=1;d.dead=1;for(const c2 of s.bunk)if(Math.abs(c2.x-c.x)<=8&&c2.y-c.y===8&&Math.random()<.5)c2.dead=1}
      if(!d.dead&&d.y>478&&d.y<536&&Math.abs(d.x-s.x)<20){d.dead=1;hurt('Volltreffer, igitt!')}
    }
    // Kackhaufen fressen sich durch die Mauern
    for(const i of alive)for(const c of s.bunk)if(!c.dead&&Math.abs(c.x+4-i.x)<16&&Math.abs(c.y+4-i.y)<14)c.dead=1;
    s.bunk=s.bunk.filter(c=>!c.dead);
    s.shots=s.shots.filter(b=>!b.dead&&b.y>60);s.drops=s.drops.filter(d=>!d.dead&&d.y<560);
    if(alive.some(i=>i.alive&&i.y>455)){lose('Die Kackhaufen haben Dirk erreicht.');return}
    if(!s.inv.some(i=>i.alive)){s.wave++;s.drops=[];addPts(50);pop(W/2,260,'Welle '+(s.wave+1)+'! +50','#ffcf1f',40);SFX.win();if(s.wave%2===0)for(const bx of[170,370,590,790])BUNK.forEach((row,r)=>[...row].forEach((ch,c)=>{if(ch==='#'&&!s.bunk.some(q=>q.x===bx-32+c*8&&q.y===404+r*8))s.bunk.push({x:bx-32+c*8,y:404+r*8})}));this.wave()}
  },
  draw(){
    const s=G.sh,th=G.L.th;
    drawSky(th);
    ctx.fillStyle='#2a3d3a';ctx.fillRect(0,470,W,70);ctx.fillStyle=th.water;ctx.fillRect(0,478,W,62);
    ctx.fillStyle='#8f989c';ctx.fillRect(0,466,W,10);
    ctx.fillStyle='#9aa4aa';for(const c of s.bunk)ctx.fillRect(c.x,c.y,8,8);
    for(const i of s.inv)if(i.alive)drawPoo(i.x,i.y,0,1.7-i.r*.08,POOCOL[i.r],s.frame);
    if(s.duck)drawDuck({x:s.duck.x,y:86,vx:s.duck.vx});
    for(const b of s.shots){ctx.fillStyle='#bfe8f7';rr(b.x-3,b.y-14,6,22,3);ctx.fill();ctx.fillStyle='#ffffff';ctx.fillRect(b.x-1,b.y-12,2,14);ctx.fillStyle='#8fd0ef88';ctx.fillRect(b.x-2,b.y+8,4,16)}
    for(const d of s.drops){ctx.fillStyle='#6b4423';ctx.save();ctx.translate(d.x,d.y);ctx.rotate(Math.sin(d.t*20)*.4);ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(4,0);ctx.lineTo(-3,3);ctx.lineTo(3,8);ctx.lineTo(-2,8);ctx.lineTo(-4,1);ctx.closePath();ctx.fill();ctx.restore()}
    if(G.inv>0&&Math.sin(tclock*30)>0)ctx.globalAlpha=.4;
    drawDirkS(s.x,532,.62,{tool:'spritze',swing:1.1});ctx.globalAlpha=1;
    drawParts();
  },
  hud(){const s=G.sh,a=s.inv.filter(i=>i.alive).length;return{label:'Welle '+(s.wave+1),frac:1-a/s.inv.length,good:1,text:'noch '+a}}
};
