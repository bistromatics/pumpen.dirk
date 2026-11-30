/* ---------- Level 5: Der Spülschlauch ---------- */
const SC=38,SX=62,SY=96,SW=22,SH=11;
MODES.snake={
  lives:true,
  init(){G.s={got:0,duck:null,nduck:12};this.reset();this.place()},
  reset(){const s=G.s;s.body=[{x:5,y:5},{x:4,y:5},{x:3,y:5}];s.dir='right';s.q=[];s.acc=0;s.wait=.8},
  place(){const s=G.s;let c;do{c={x:Math.floor(Math.random()*SW),y:Math.floor(Math.random()*SH)}}while(s.body.some(b=>b.x===c.x&&b.y===c.y)||(s.duck&&s.duck.x===c.x&&s.duck.y===c.y));s.leak=c},
  turn(d){const s=G.s,last=s.q.length?s.q[s.q.length-1]:s.dir,opp={left:'right',right:'left',up:'down',down:'up'};if(d!==last&&d!==opp[last]&&s.q.length<3)s.q.push(d)},
  press(id){if(DIRS[id])this.turn(id)},
  down(p){this.sw=p},
  up(p){const s=G.s;if(!this.sw)return;const dx=p.x-this.sw.x,dy=p.y-this.sw.y;
    if(Math.hypot(dx,dy)>30)this.turn(dirTo(dx,dy));
    else{const h=s.body[0],hx=SX+(h.x+.5)*SC,hy=SY+(h.y+.5)*SC,cur=s.q.length?s.q[s.q.length-1]:s.dir;
      // Tippen: relativ zum Kopf abbiegen (quer zur Fahrtrichtung)
      if(cur==='left'||cur==='right')this.turn(p.y<hy?'up':'down');else this.turn(p.x<hx?'left':'right')}
    this.sw=null},
  update(dt){
    const s=G.s;if(s.wait>0){s.wait-=dt;return}
    s.nduck-=dt;if(s.nduck<=0&&!s.duck){let c;do{c={x:Math.floor(Math.random()*SW),y:Math.floor(Math.random()*SH)}}while(s.body.some(b=>b.x===c.x&&b.y===c.y));s.duck={...c,t:7};s.nduck=rnd(14,20)}
    if(s.duck){s.duck.t-=dt;if(s.duck.t<=0)s.duck=null}
    const iv=Math.max(.085,.16-s.got*.006);s.acc+=dt;
    while(s.acc>=iv){s.acc-=iv;
      if(s.q.length)s.dir=s.q.shift();
      const[dx,dy]=DIRS[s.dir],h=s.body[0],n={x:h.x+dx,y:h.y+dy};
      if(n.x<0||n.y<0||n.x>=SW||n.y>=SH||s.body.slice(0,-1).some(b=>b.x===n.x&&b.y===n.y)){
        burst(SX+(h.x+.5)*SC,SY+(h.y+.5)*SC,'#8fd0ef',20);if(hurt('Schlauch geknickt!')&&G.lives>0)this.reset();return}
      s.body.unshift(n);
      if(n.x===s.leak.x&&n.y===s.leak.y){s.got++;addPts(10);pop(SX+n.x*SC,SY+n.y*SC,'+10 Leck dicht','#7dff9b',22);SFX.fix();
        if(s.got>=G.L.goal){win(Math.round(G.time));return}this.place()}
      else s.body.pop();
      if(s.duck&&n.x===s.duck.x&&n.y===s.duck.y){addPts(100);pop(SX+n.x*SC,SY+n.y*SC,'+100 Entchen!','#ffe14d');SFX.bonus();s.duck=null}
    }
  },
  draw(){
    const s=G.s,th=G.L.th;
    drawSky(th);ctx.fillStyle='#55644a';ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#8f989c';ctx.fillRect(SX-12,SY-12,SW*SC+24,SH*SC+24);
    ctx.fillStyle=th.water;ctx.fillRect(SX,SY,SW*SC,SH*SC);
    ctx.strokeStyle='#ffffff10';ctx.lineWidth=1;for(let x=0;x<=SW;x++){ctx.beginPath();ctx.moveTo(SX+x*SC,SY);ctx.lineTo(SX+x*SC,SY+SH*SC);ctx.stroke()}for(let y=0;y<=SH;y++){ctx.beginPath();ctx.moveTo(SX,SY+y*SC);ctx.lineTo(SX+SW*SC,SY+y*SC);ctx.stroke()}
    ctx.fillStyle='#ffffff40';for(let i=0;i<30;i++){const x=SX+((i*97)%(SW*SC)),y=SY+SH*SC-((tclock*25+i*31)%(SH*SC));ctx.beginPath();ctx.arc(x,y,2,0,7);ctx.fill()}
        // Leck
    const lx=SX+(s.leak.x+.5)*SC,ly=SY+(s.leak.y+.5)*SC;ctx.fillStyle='#4d3a22';ctx.beginPath();ctx.arc(lx,ly,13,0,7);ctx.fill();
    for(let i=0;i<3;i++){const k=(tclock*2+i/3)%1;ctx.strokeStyle=`rgba(143,208,239,${1-k})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(lx,ly,8+k*14,0,7);ctx.stroke()}
    ctx.fillStyle='#8fd0ef';ctx.beginPath();ctx.moveTo(lx,ly-10);ctx.quadraticCurveTo(lx+8,ly+2,lx,ly+6);ctx.quadraticCurveTo(lx-8,ly+2,lx,ly-10);ctx.fill();
    if(s.duck)drawDuck({x:SX+(s.duck.x+.5)*SC,y:SY+(s.duck.y+.6)*SC,vx:1});
    // Schlauch
    const pts=s.body.map(b=>[SX+(b.x+.5)*SC,SY+(b.y+.5)*SC]);
    if(G.inv>0&&Math.sin(tclock*30)>0)ctx.globalAlpha=.4;
    ctx.lineCap='round';ctx.lineJoin='round';
    ctx.strokeStyle='#1b2a33';ctx.lineWidth=26;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();
    ctx.strokeStyle='#d6402f';ctx.lineWidth=20;ctx.stroke();
    ctx.strokeStyle='#ff7a5c';ctx.lineWidth=5;ctx.stroke();
    ctx.fillStyle='#ffcf1f';for(let i=2;i<pts.length;i+=3){ctx.beginPath();ctx.arc(pts[i][0],pts[i][1],5,0,7);ctx.fill()}
    const h=pts[0],[dx,dy]=DIRS[s.dir];ctx.save();ctx.translate(h[0],h[1]);ctx.rotate(Math.atan2(dy,dx));
    ctx.fillStyle='#c9a227';rr(-6,-12,22,24,5);ctx.fill();ctx.fillStyle='#8a6d12';ctx.fillRect(12,-7,8,14);ctx.fillStyle='#8fd0ef';ctx.beginPath();ctx.arc(22,0,3+Math.sin(tclock*20),0,7);ctx.fill();ctx.restore();
    ctx.globalAlpha=1;ctx.lineCap='butt';
    // Dirk am Rand hält den Schlauch
    drawDirkS(30,530,.55,{face:1,swing:.3});
    drawParts();
  },
  hud(){return{label:'Lecks abgedichtet',frac:G.s.got/G.L.goal,good:1,text:G.s.got+' / '+G.L.goal}}
};
