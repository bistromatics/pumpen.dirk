/* ---------- Level 8: Dirks Lager aufräumen ---------- */
const BW=10,BH=18,BC=25,BX=355,BY=80;
const SHAPES=[[[0,1],[1,1],[2,1],[3,1]],[[0,0],[1,0],[0,1],[1,1]],[[1,0],[0,1],[1,1],[2,1]],[[0,0],[0,1],[1,1],[2,1]],[[2,0],[0,1],[1,1],[2,1]],[[1,0],[2,0],[0,1],[1,1]],[[0,0],[1,0],[1,1],[2,1]]];
const BCOL=['#2f7fb5','#ffcf1f','#8a6a9e','#c8322b','#d2772a','#6fbf73','#9aa4aa'];
MODES.blocks={
  endless:true,
  btns:['left','right','up','down','a'],aLabel:'Abstellen',
  init(){const b={grid:Array.from({length:BH},()=>Array(BW).fill(-1)),lines:0,acc:0,rep:0,bag:[]};G.bl=b;b.next=this.rand();this.spawn()},
  rand(){const b=G.bl;if(!b.bag.length)b.bag=[0,1,2,3,4,5,6].sort(()=>Math.random()-.5);return b.bag.pop()},
  spawn(){const b=G.bl;b.cur={t:b.next,cells:SHAPES[b.next].map(c=>[...c]),x:3,y:0};b.next=this.rand();if(this.hit(b.cur.cells,b.cur.x,b.cur.y))lose('Das Lager quillt über.')},
  hit(cells,x,y){const g=G.bl.grid;return cells.some(([cx,cy])=>{const gx=x+cx,gy=y+cy;return gx<0||gx>=BW||gy>=BH||(gy>=0&&g[gy][gx]>=0)})},
  rot(){const c=G.bl.cur;if(c.t===1)return;const n=Math.max(...c.cells.map(p=>Math.max(p[0],p[1])))+1;const r=c.cells.map(([x,y])=>[n-1-y,x]);
    for(const k of[0,-1,1,-2,2])if(!this.hit(r,c.x+k,c.y)){c.cells=r;c.x+=k;beep(700,.03,'square',.03);return}},
  shift(d){const c=G.bl.cur;if(!this.hit(c.cells,c.x+d,c.y))c.x+=d},
  drop(){const c=G.bl.cur;while(!this.hit(c.cells,c.x,c.y+1))c.y++;this.lock()},
  press(id){const b=G.bl;if(id==='left'){this.shift(-1);b.rep=-.18}if(id==='right'){this.shift(1);b.rep=-.18}if(id==='up')this.rot();if(id==='a')this.drop()},
  down(p){if(p.x>BX&&p.x<BX+BW*BC&&p.y>BY&&p.y<BY+BH*BC)this.rot()},
  lock(){const b=G.bl,c=b.cur;for(const[cx,cy]of c.cells){if(c.y+cy<0){lose('Das Lager quillt über.');return}b.grid[c.y+cy][c.x+cx]=c.t}
    beep(160,.06,'square',.04);
    // Volle Reihen räumen, danach rutscht alles nach unten in die Lücken (auch mehrfach hintereinander)
    const full=[];
    for(let pass=0;pass<10;pass++){const now=[];b.grid.forEach((row,i)=>{if(row.every(v=>v>=0))now.push(i)});if(!now.length)break;
      for(const i of now){b.grid[i]=Array(BW).fill(-1);full.push(i);for(let k=0;k<12;k++)G.parts.push({x:BX+rnd(0,BW*BC),y:BY+i*BC+13,vx:rnd(-150,150),vy:-rnd(60,200),g:500,life:.8,col:BCOL[Math.floor(Math.random()*7)],r:rnd(3,5)})}
      for(let x=0;x<BW;x++){let w=BH-1;for(let y=BH-1;y>=0;y--)if(b.grid[y][x]>=0){const v=b.grid[y][x];b.grid[y][x]=-1;b.grid[w][x]=v;w--}}}
    if(full.length){
      b.lines+=full.length;const pts=full.length>=4?100:10*full.length;addPts(pts);pop(BX+BW*BC/2,BY+200,full.length>=4?'+100 Großinventur!':'+'+pts+' ins Regal sortiert','#7dff9b',26);SFX.fix();
      if(Math.floor(b.lines/5)>Math.floor((b.lines-full.length)/5))pop(BX+BW*BC/2,BY+150,'Schneller!','#ffcf1f',30)}
    this.spawn()},
  update(dt){const b=G.bl;
    if(inp.left||inp.right){b.rep+=dt;if(b.rep>.06){b.rep=0;this.shift(inp.left?-1:1)}}
    const iv=inp.down?.04:Math.max(.07,.7*Math.pow(.93,b.lines));b.acc+=dt;
    if(b.acc>=iv){b.acc=0;const c=b.cur;if(!this.hit(c.cells,c.x,c.y+1))c.y++;else this.lock()}},
  cellDraw(x,y,t,a=1){ctx.globalAlpha=a;ctx.fillStyle='#b8874f';ctx.fillRect(x+1,y+1,BC-2,BC-2);ctx.fillStyle='#d2a56a';ctx.fillRect(x+1,y+1,BC-2,3);ctx.fillStyle='#8a5f33';ctx.fillRect(x+1,y+BC-4,BC-2,3);
    ctx.fillStyle=BCOL[t];ctx.fillRect(x+4,y+6,BC-8,BC-12);const cx=x+BC/2,cy=y+BC/2;ctx.fillStyle='#fff';ctx.strokeStyle='#fff';ctx.lineWidth=2;
    if(t===0){ctx.fillRect(cx-6,cy-2,12,4)}else if(t===1){ctx.beginPath();ctx.arc(cx,cy,4,0,7);ctx.stroke()}else if(t===2){ctx.beginPath();ctx.moveTo(cx-6,cy);ctx.quadraticCurveTo(cx,cy-6,cx+6,cy);ctx.stroke()}else if(t===3){ctx.beginPath();ctx.arc(cx,cy,4,0,7);ctx.moveTo(cx-5,cy);ctx.lineTo(cx+5,cy);ctx.stroke()}else if(t===4){ctx.beginPath();ctx.arc(cx,cy,5,0,4.5);ctx.stroke()}else if(t===5){ctx.fillRect(cx-1.5,cy-6,3,12);ctx.fillRect(cx-4,cy-6,8,3)}else{ctx.fillRect(cx-5,cy-1,10,3);ctx.beginPath();ctx.arc(cx+5,cy,3,0,7);ctx.fill()}
    ctx.globalAlpha=1},
  draw(){
    const b=G.bl,th=G.L.th;
    ctx.fillStyle='#d9d2c1';ctx.fillRect(0,0,W,H);ctx.fillStyle='#cbc3b0';for(let x=0;x<W;x+=80)ctx.fillRect(x,0,3,H);ctx.fillStyle='#9a9384';ctx.fillRect(0,500,W,40);
    // Regale im Hintergrund
    for(const sx of[20,690]){ctx.fillStyle='#596870';ctx.fillRect(sx,110,8,390);ctx.fillRect(sx+242,110,8,390);for(let y=150;y<500;y+=70){ctx.fillStyle='#e07a1f';ctx.fillRect(sx,y,250,7);for(let i=0;i<5;i++){const t=(i+y+sx)%7;if((i*y+sx)%3)ctx.fillStyle=BCOL[t],ctx.fillRect(sx+14+i*46,y-30,38,30)}}}
    ctx.fillStyle='#4d4a42';ctx.fillRect(BX-12,BY-4,BW*BC+24,BH*BC+16);ctx.fillStyle='#efe9da';ctx.fillRect(BX,BY,BW*BC,BH*BC);
    ctx.strokeStyle='#00000010';ctx.lineWidth=1;for(let x=0;x<=BW;x++){ctx.beginPath();ctx.moveTo(BX+x*BC,BY);ctx.lineTo(BX+x*BC,BY+BH*BC);ctx.stroke()}
    ctx.fillStyle='#1f4785';rr(70,92,150,34,6);ctx.fill();ctx.fillStyle='#fff';ctx.font='400 20px "Lilita One",sans-serif';ctx.textAlign='center';ctx.fillText('Dirks Lager',145,116);
    b.grid.forEach((row,y)=>row.forEach((v,x)=>{if(v>=0)this.cellDraw(BX+x*BC,BY+y*BC,v)}));
    const c=b.cur;let gy=c.y;while(!this.hit(c.cells,c.x,gy+1))gy++;
    for(const[cx,cy]of c.cells){this.cellDraw(BX+(c.x+cx)*BC,BY+(gy+cy)*BC,c.t,.25);if(c.y+cy>=0)this.cellDraw(BX+(c.x+cx)*BC,BY+(c.y+cy)*BC,c.t)}
    ctx.fillStyle='#0b1e24b0';rr(660,120,150,120,12);ctx.fill();ctx.fillStyle='#cfe0e3';ctx.font='700 13px Nunito,sans-serif';ctx.textAlign='left';ctx.fillText('Nächstes Teil',674,142);
    for(const[cx,cy]of SHAPES[b.next])this.cellDraw(690+cx*BC,160+cy*BC,b.next);
    drawDirkS(275,520,1.1,{swing:Math.max(0,Math.sin(tclock*2.5)),face:1});
    ctx.fillStyle='#fff';rr(205,230,150,52,12);ctx.fill();ctx.beginPath();ctx.moveTo(265,280);ctx.lineTo(280,300);ctx.lineTo(285,280);ctx.fill();ctx.fillStyle='#1b1b10';ctx.font='800 14px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText('Das kann man',280,252);ctx.fillText('noch gebrauchen!',280,270);
    drawParts();
  },
  hud(){return{label:'Regalreihen einsortiert',frac:G.bl.lines/G.L.goal,good:1,text:G.bl.lines+' / '+G.L.goal}}
};
