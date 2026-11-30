/* ---------- Level 8: Betonteile stapeln ---------- */
const BW=10,BH=18,BC=25,BX=355,BY=80;
const SHAPES=[[[0,1],[1,1],[2,1],[3,1]],[[0,0],[1,0],[0,1],[1,1]],[[1,0],[0,1],[1,1],[2,1]],[[0,0],[0,1],[1,1],[2,1]],[[2,0],[0,1],[1,1],[2,1]],[[1,0],[2,0],[0,1],[1,1]],[[0,0],[1,0],[1,1],[2,1]]];
const BCOL=['#2f7fb5','#ffcf1f','#8a6a9e','#c8322b','#d2772a','#6fbf73','#9aa4aa'];
MODES.blocks={
  btns:['left','right','up','down','a'],aLabel:'Fallen',
  init(){const b={grid:Array.from({length:BH},()=>Array(BW).fill(-1)),lines:0,acc:0,rep:0,bag:[]};G.bl=b;b.next=this.rand();this.spawn()},
  rand(){const b=G.bl;if(!b.bag.length)b.bag=[0,1,2,3,4,5,6].sort(()=>Math.random()-.5);return b.bag.pop()},
  spawn(){const b=G.bl;b.cur={t:b.next,cells:SHAPES[b.next].map(c=>[...c]),x:3,y:0};b.next=this.rand();if(this.hit(b.cur.cells,b.cur.x,b.cur.y))lose('Das Becken ist bis oben voll.')},
  hit(cells,x,y){const g=G.bl.grid;return cells.some(([cx,cy])=>{const gx=x+cx,gy=y+cy;return gx<0||gx>=BW||gy>=BH||(gy>=0&&g[gy][gx]>=0)})},
  rot(){const c=G.bl.cur;if(c.t===1)return;const n=Math.max(...c.cells.map(p=>Math.max(p[0],p[1])))+1;const r=c.cells.map(([x,y])=>[n-1-y,x]);
    for(const k of[0,-1,1,-2,2])if(!this.hit(r,c.x+k,c.y)){c.cells=r;c.x+=k;beep(700,.03,'square',.03);return}},
  shift(d){const c=G.bl.cur;if(!this.hit(c.cells,c.x+d,c.y))c.x+=d},
  drop(){const c=G.bl.cur;while(!this.hit(c.cells,c.x,c.y+1))c.y++;this.lock()},
  press(id){const b=G.bl;if(id==='left'){this.shift(-1);b.rep=-.18}if(id==='right'){this.shift(1);b.rep=-.18}if(id==='up')this.rot();if(id==='a')this.drop()},
  down(p){if(p.x>BX&&p.x<BX+BW*BC&&p.y>BY&&p.y<BY+BH*BC)this.rot()},
  lock(){const b=G.bl,c=b.cur;for(const[cx,cy]of c.cells){if(c.y+cy<0){lose('Das Becken ist bis oben voll.');return}b.grid[c.y+cy][c.x+cx]=c.t}
    beep(160,.06,'square',.04);
    const full=[];b.grid.forEach((row,i)=>{if(row.every(v=>v>=0))full.push(i)});
    if(full.length){for(const i of full){b.grid.splice(i,1);b.grid.unshift(Array(BW).fill(-1));for(let k=0;k<12;k++)G.parts.push({x:BX+rnd(0,BW*BC),y:BY+i*BC+13,vx:rnd(-150,150),vy:-rnd(60,200),g:500,life:.8,col:'#cfd6da',r:rnd(2,4)})}
      b.lines+=full.length;const pts=full.length>=4?100:10*full.length;addPts(pts);pop(BX+BW*BC/2,BY+200,full.length>=4?'+100 Vierer!':'+'+pts+' Reihe dicht','#7dff9b',26);SFX.fix();
      if(b.lines>=G.L.goal){win(Math.round(G.time));return}}
    this.spawn()},
  update(dt){const b=G.bl;
    if(inp.left||inp.right){b.rep+=dt;if(b.rep>.06){b.rep=0;this.shift(inp.left?-1:1)}}
    const iv=inp.down?.04:Math.max(.25,.7-b.lines*.06);b.acc+=dt;
    if(b.acc>=iv){b.acc=0;const c=b.cur;if(!this.hit(c.cells,c.x,c.y+1))c.y++;else this.lock()}},
  cellDraw(x,y,t,a=1){ctx.globalAlpha=a;ctx.fillStyle=BCOL[t];ctx.fillRect(x+1,y+1,BC-2,BC-2);ctx.fillStyle='#ffffff40';ctx.fillRect(x+1,y+1,BC-2,4);ctx.fillStyle='#00000030';ctx.fillRect(x+1,y+BC-5,BC-2,4);ctx.fillStyle='#00000022';ctx.beginPath();ctx.arc(x+BC/2,y+BC/2,3,0,7);ctx.fill();ctx.globalAlpha=1},
  draw(){
    const b=G.bl,th=G.L.th;
    drawSky(th);drawHills(th,0,300,24);ctx.fillStyle=th.ground;ctx.fillRect(0,430,W,110);
    ctx.fillStyle='#8f989c';ctx.fillRect(BX-12,BY-4,BW*BC+24,BH*BC+16);ctx.fillStyle='#3f4a3c';ctx.fillRect(BX,BY,BW*BC,BH*BC);
    ctx.fillStyle='#ffffff40';for(let i=0;i<20;i++){ctx.beginPath();ctx.arc(BX+((i*41)%(BW*BC)),BY+BH*BC-((tclock*30+i*29)%(BH*BC)),2,0,7);ctx.fill()}
    b.grid.forEach((row,y)=>row.forEach((v,x)=>{if(v>=0)this.cellDraw(BX+x*BC,BY+y*BC,v)}));
    const c=b.cur;let gy=c.y;while(!this.hit(c.cells,c.x,gy+1))gy++;
    for(const[cx,cy]of c.cells){this.cellDraw(BX+(c.x+cx)*BC,BY+(gy+cy)*BC,c.t,.25);if(c.y+cy>=0)this.cellDraw(BX+(c.x+cx)*BC,BY+(c.y+cy)*BC,c.t)}
    ctx.fillStyle='#0b1e24b0';rr(660,120,150,120,12);ctx.fill();ctx.fillStyle='#cfe0e3';ctx.font='700 13px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText('Nächstes Teil',674,142);
    for(const[cx,cy]of SHAPES[b.next])this.cellDraw(690+cx*BC,160+cy*BC,b.next);
    drawDirkS(275,520,1.1,{swing:Math.max(0,Math.sin(tclock*2.5)),face:1});
    drawWeather(th);drawParts();
  },
  hud(){return{label:'Reihen abgedichtet',frac:G.bl.lines/G.L.goal,good:1,text:G.bl.lines+' / '+G.L.goal}}
};
