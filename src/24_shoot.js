/* ---------- Level 6: Die Schlamm-Invasion ---------- */
const BLOBCOL=['#7a5a2e','#5f7a2e','#6a4a6e','#8a6a2a'];
function drawPoo(x,y,r){ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(r)*.3);ctx.fillStyle='#6b4423';
  ctx.beginPath();ctx.ellipse(0,6,11,5,0,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(0,0,8,4.5,0,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(0,-5,5,3.5,0,0,7);ctx.fill();
  ctx.beginPath();ctx.moveTo(-2,-8);ctx.quadraticCurveTo(1,-14,4,-11);ctx.lineTo(1,-7);ctx.fill();ctx.fillStyle='#8a5a30';ctx.beginPath();ctx.ellipse(-3,4,4,1.6,0,0,7);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-3,0,2,0,7);ctx.arc(3,0,2,0,7);ctx.fill();ctx.fillStyle='#111';ctx.beginPath();ctx.arc(-3,.5,1,0,7);ctx.arc(3,.5,1,0,7);ctx.fill();ctx.restore()}
MODES.shoot={
  lives:true,btns:['left','right','a'],aLabel:'Feuer!',
  init(){G.sh={x:480,tx:null,wave:0,shots:[],drops:[],cd:0,duck:null,nduck:9,shields:[220,480,740].map(x=>({x,hp:8}))};this.wave()},
  wave(){const s=G.sh,rows=3+s.wave,cols=8;s.inv=[];s.dx=1;s.step=0;
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)s.inv.push({x:200+c*72,y:110+r*52,r,alive:true});
    s.speed=40+s.wave*25;s.drop=1.2},
  press(id){if(id==='a')this.fire()},
  fire(){const s=G.sh;if(s.cd>0||s.shots.length>=3)return;s.cd=.32;s.shots.push({x:s.x+14,y:450,rot:rnd(-.3,.3)});beep(180,.08,'sine',.06,-60)},
  down(p){G.sh.tx=p.x},move(p,held){if(held)G.sh.tx=p.x},up(){G.sh.tx=null},
  update(dt){
    const s=G.sh;
    let mv=(inp.right?1:0)-(inp.left?1:0);if(s.tx!=null&&!mv)mv=Math.max(-1,Math.min(1,(s.tx-s.x)/30));
    s.x=Math.max(40,Math.min(920,s.x+mv*380*dt));
    s.cd-=dt;if(inp.a)this.fire();
    for(const b of s.shots){b.y-=560*dt;b.rot+=dt*4}
    const alive=s.inv.filter(i=>i.alive),n=alive.length;
    const sp=s.speed*(1+(1-n/s.inv.length)*2.2);
    let edge=false;for(const i of alive){i.x+=s.dx*sp*dt;if(i.x>930||i.x<30)edge=true}
    if(edge){s.dx*=-1;for(const i of alive){i.y+=16;i.x+=s.dx*4}}
    s.drop-=dt;if(s.drop<=0&&n){s.drop=rnd(.5,1.1)*(1-s.wave*.2);const cols={};for(const i of alive){const k=Math.round(i.x);if(!cols[k]||cols[k].y<i.y)cols[k]=i}
      const cand=Object.values(cols),i=cand[Math.floor(Math.random()*cand.length)];s.drops.push({x:i.x,y:i.y+16})}
    for(const d of s.drops)d.y+=230*dt;
    s.nduck-=dt;if(s.nduck<=0&&!s.duck){s.duck={x:-30,vx:150};s.nduck=rnd(12,18)}
    if(s.duck){s.duck.x+=s.duck.vx*dt;if(s.duck.x>W+40)s.duck=null}
    for(const b of s.shots){
      for(const i of alive)if(i.alive&&!b.dead&&Math.abs(b.x-i.x)<24&&Math.abs(b.y-i.y)<20){i.alive=false;b.dead=1;addPts(10);pop(i.x,i.y,'+10','#7dff9b',20);burst(i.x,i.y,BLOBCOL[i.r%4],12);beep(300,.08,'square',.04,-150)}
      if(s.duck&&!b.dead&&Math.abs(b.x-s.duck.x)<26&&Math.abs(b.y-88)<22){b.dead=1;addPts(100);pop(s.duck.x,100,'+100 Entchen!','#ffe14d');SFX.bonus();s.duck=null}
      for(const sh of s.shields)if(sh.hp>0&&!b.dead&&b.y<440&&b.y>410&&Math.abs(b.x-sh.x)<40){b.dead=1}
    }
    for(const d of s.drops){
      for(const sh of s.shields)if(sh.hp>0&&!d.dead&&d.y>410&&d.y<440&&Math.abs(d.x-sh.x)<40){sh.hp--;d.dead=1;burst(d.x,d.y,'#8f989c',5)}
      if(!d.dead&&d.y>470&&d.y<530&&Math.abs(d.x-s.x)<22){d.dead=1;hurt('Schlammspritzer!')}
    }
    s.shots=s.shots.filter(b=>!b.dead&&b.y>60);s.drops=s.drops.filter(d=>!d.dead&&d.y<560);
    if(alive.some(i=>i.alive&&i.y>400)){lose('Die Schlammmonster haben das Becken erobert.');return}
    if(!s.inv.some(i=>i.alive)){if(s.wave===0){s.wave=1;pop(W/2,260,'Zweite Welle!','#ffcf1f',40);this.wave()}else win(timeBonus())}
  },
  draw(){
    const s=G.sh,th=G.L.th;
    drawSky(th);
    ctx.fillStyle='#2a3d3a';ctx.fillRect(0,470,W,70);ctx.fillStyle=th.water;ctx.fillRect(0,478,W,62);
    ctx.fillStyle='#8f989c';ctx.fillRect(0,466,W,10);
    for(const sh of s.shields)if(sh.hp>0){ctx.globalAlpha=.4+sh.hp/8*.6;ctx.fillStyle='#9aa4aa';rr(sh.x-40,412,80,28,6);ctx.fill();ctx.fillStyle='#6d777c';ctx.fillRect(sh.x-40,432,80,8);ctx.globalAlpha=1}
    for(const i of s.inv)if(i.alive){const bob=Math.sin(tclock*4+i.x*.05)*3;drawBlob(i.x,i.y+bob,17,BLOBCOL[i.r%4]);
      ctx.strokeStyle=BLOBCOL[i.r%4];ctx.lineWidth=3;for(let k=-1;k<=1;k++){ctx.beginPath();ctx.moveTo(i.x+k*8,i.y+14+bob);ctx.lineTo(i.x+k*8+Math.sin(tclock*8+k)*4,i.y+24+bob);ctx.stroke()}}
    if(s.duck)drawDuck({x:s.duck.x,y:88,vx:1});
    for(const b of s.shots)drawPoo(b.x,b.y,b.rot);
    ctx.fillStyle='#6b4a2a';for(const d of s.drops){ctx.beginPath();ctx.ellipse(d.x,d.y,5,8,0,0,7);ctx.fill()}
    if(G.inv>0&&Math.sin(tclock*30)>0)ctx.globalAlpha=.4;
    drawDirkS(s.x,532,.62,{tool:'spritze',swing:1.1});ctx.globalAlpha=1;
    drawParts();
  },
  hud(){const s=G.sh,a=s.inv.filter(i=>i.alive).length;return{label:'Welle '+(s.wave+1)+' von 2',frac:1-a/s.inv.length,good:1,text:'noch '+a}}
};
