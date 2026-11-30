/* ---------- Level 2: Labyrinth durchs Oberbergische ---------- */
const CHESTS=[['Kürten',3,1],['Dürscheid',8,1],['Lindlar',14,1],['Ründeroth',17,3],['Rösrath',3,3],['Donrath',4,5],['Wiehl',19,5],['Homburg-Bröl',15,7],['Eckenhagen',21,7],['Brüchermühle',19,9],['Much',10,9],['Seelscheid',5,9],['Winterscheid',15,10]];
const MZ=["#######################",
"#o.........#.........o#",
"#.###.####.#.####.###.#",
".......................",
"#.###.#.#######.#.###.#",
"#.....#....#....#.....#",
"###.#.####.#.####.#.###",
"#...#.....HHH.....#...#",
"#.#####.#.###.#.#####.#",
"#.......#..D..#.......#",
"#o#####.#######.#####o#",
"#######################"];
const MC=32,MX=204,MY=122,DIRS={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
function mzOpen(c,r,rat){c=(c+23)%23;const ch=(MZ[r]||'')[c];return ch!==undefined&&ch!=='#'&&(rat||ch!=='H')}
function dirTo(dx,dy){return Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up')}
MODES.maze={
  lives:true,endless:true,btns:['left','right','up','down'],
  init(){
    G.m={round:1};this.fill()},
  fill(){
    const m=Object.assign(G.m,{pel:new Map(),pow:new Set(),fright:0,ate:0,duck:null,duckDone:0});
    CHESTS.forEach(([n,c,r])=>m.pel.set(c+','+r,n));
    MZ.forEach((row,r)=>[...row].forEach((ch,c)=>{if(ch==='o')m.pow.add(c+','+r)}));
    m.dots=new Set();MZ.forEach((row,r)=>[...row].forEach((ch,c)=>{const k=c+','+r;if(ch==='.'&&!m.pel.has(k)&&!(r===9&&c===11)&&!(r===3&&(c<2||c>20)))m.dots.add(k)}));
    m.total=m.pel.size;m.dtotal=m.dots.size;m.mt=0;this.reset();
  },
  reset(){const m=G.m;m.d={cx:11,cy:9,p:0,dir:null,next:null,face:1};
    m.rats=[0,1,2,3].map(i=>({cx:[11,10,12,11][i],cy:7,p:0,dir:null,wait:[0,2.5,5,8][i],home:true,i}));m.mt=0;},
  press(id){if(DIRS[id])G.m.d.next=id},
  down(p){const d=G.m.d;this.sw=p;const x=MX+(d.cx+.5)*MC,y=MY+(d.cy+.5)*MC;d.next=dirTo(p.x-x,p.y-y)},
  up(p){if(this.sw){const dx=p.x-this.sw.x,dy=p.y-this.sw.y;if(Math.hypot(dx,dy)>30)G.m.d.next=dirTo(dx,dy)}this.sw=null},
  collect(e){const m=G.m,key=e.cx+','+e.cy;if(m.pel.has(key)){const n=m.pel.get(key);m.pel.delete(key);addPts(10);m.ate++;pop(MX+(e.cx+.5)*MC,MY+e.cy*MC,'Kläranlage '+n+'! +10','#7dff9b',20);SFX.fix()}
      if(m.dots.delete(key)){addPts(1);if(m.dots.size%2)beep(1100,.025,'square',.015)}
      if(m.pow.delete(key)){m.fright=Math.max(2,5.5-m.round*.5);pop(MX+e.cx*MC,MY+e.cy*MC,'Spülpistole!','#8fd0ef',24);SFX.reload()}},
  step(e,sp,dt,rat,choose){
    let rem=sp*dt;
    for(let guard=0;guard<4&&rem>0;guard++){
      if(e.dir){const need=1-e.p;const mv=Math.min(rem,need);e.p+=mv;rem-=mv;if(e.p>=1){const[dx,dy]=DIRS[e.dir];e.cx=(e.cx+dx+23)%23;e.cy+=dy;e.p=0;choose(e)}}
      else{choose(e);if(!e.dir)break}
    }
  },
  update(dt){
    const m=G.m,d=m.d,prog=Math.min(1,G.time/G.L.time);
    m.fright=Math.max(0,m.fright-dt);
    // Umkehr sofort erlauben
    const opp={left:'right',right:'left',up:'down',down:'up'};
    if(d.next&&d.dir&&d.next===opp[d.dir]&&d.p>0){const[dx,dy]=DIRS[d.dir];d.cx+=dx;d.cy+=dy;d.p=1-d.p;d.dir=d.next}
    // Kurven-Toleranz: kurz nach einer Kreuzung darf man noch abbiegen, kurz davor schon vorab
    else if(d.next&&d.dir&&d.next!==d.dir){const[nx,ny]=DIRS[d.next],[fx,fy]=DIRS[d.dir];
      if(d.p<=.5&&mzOpen(d.cx+nx,d.cy+ny)){d.p=0;d.dir=d.next;d.face=nx?nx:d.face}
      else if(d.p>.5&&mzOpen(d.cx+fx+nx,d.cy+fy+ny)){d.cx=(d.cx+fx+23)%23;d.cy+=fy;d.p=0;d.dir=d.next;d.face=nx?nx:d.face;this.collect(d)}}
    this.step(d,7,dt,false,e=>{
      this.collect(e);
      if(e.next&&mzOpen(e.cx+DIRS[e.next][0],e.cy+DIRS[e.next][1])){e.dir=e.next}
      else if(e.dir&&!mzOpen(e.cx+DIRS[e.dir][0],e.cy+DIRS[e.dir][1]))e.dir=null;
      if(e.dir)e.face=e.dir==='left'?-1:e.dir==='right'?1:e.face;
    });
    if(m.ate===5&&!m.duck&&!m.duckDone){m.duck={cx:11,cy:3,t:8};m.duckDone=1}
    if(m.duck){m.duck.t-=dt;if(m.duck.t<=0)m.duck=null;else if(d.cx===m.duck.cx&&d.cy===m.duck.cy){addPts(100);pop(MX+11*MC,MY+3*MC,'+100 Entchen!','#ffe14d');SFX.bonus();m.duck=null}}
    m.mt+=dt;const scatter=(m.mt%27)<6,eaten=1-(m.dots.size+m.pel.size)/(m.dtotal+m.total);
    const CORN=[[21,0],[1,0],[21,11],[1,11]];
    for(const r of m.rats){
      if(r.wait>0){r.wait-=dt;continue}
      const tun=r.cy===3&&(r.cx<3||r.cx>19);
      const sp=r.home?3:m.fright?3.4:tun?3.6:Math.min(7.4,5.2+eaten*1.6+(m.round-1)*.5);
      this.step(r,sp,dt,true,e=>{
        if(MZ[e.cy][e.cx]!=='H')e.home=false;
        const back=e.dir?opp[e.dir]:null;let opts=Object.keys(DIRS).filter(k=>mzOpen(e.cx+DIRS[k][0],e.cy+DIRS[k][1],true)&&k!==back);
        if(!e.home)opts=opts.filter(k=>MZ[e.cy+DIRS[k][1]][(e.cx+DIRS[k][0]+23)%23]!=='H');
        if(!opts.length)opts=back?[back]:[];
        if(e.home){const up=opts.find(k=>k==='up');e.dir=up||(e.cx<11?'right':e.cx>11?'left':opts[0]);return}
        if(m.fright){e.dir=opts[Math.floor(Math.random()*opts.length)];return}
        // Jede Ratte hat ihre eigene Art: Verfolger, Abfänger, Zangengriff, Scheue
        let tx,ty;const fd=DIRS[d.dir||d.next||'left'];
        if(scatter){[tx,ty]=CORN[e.i]}
        else if(e.i===0){tx=d.cx;ty=d.cy}
        else if(e.i===1){tx=d.cx+fd[0]*4;ty=d.cy+fd[1]*4}
        else if(e.i===2){const a=m.rats[0];tx=d.cx+fd[0]*2;ty=d.cy+fd[1]*2;tx+=tx-a.cx;ty+=ty-a.cy}
        else{if(Math.hypot(e.cx-d.cx,e.cy-d.cy)>7){tx=d.cx;ty=d.cy}else[tx,ty]=CORN[3]}
        opts.sort((a,b)=>Math.hypot(e.cx+DIRS[a][0]-tx,e.cy+DIRS[a][1]-ty)-Math.hypot(e.cx+DIRS[b][0]-tx,e.cy+DIRS[b][1]-ty));e.dir=opts[0];
      });
      const rx=r.cx+(r.dir?DIRS[r.dir][0]*r.p:0),ry=r.cy+(r.dir?DIRS[r.dir][1]*r.p:0),dx=d.cx+(d.dir?DIRS[d.dir][0]*d.p:0),dy=d.cy+(d.dir?DIRS[d.dir][1]*d.p:0);
      if(Math.hypot(rx-dx,ry-dy)<.7){
        if(m.fright){addPts(10);pop(MX+rx*MC,MY+ry*MC,'+10 Ratte weggespült','#7dff9b',20);burst(MX+(rx+.5)*MC,MY+(ry+.5)*MC,'#8fd0ef');r.cx=11;r.cy=7;r.p=0;r.dir=null;r.wait=2;r.home=true}
        else if(hurt('Die Ratte hat dich erwischt!')){if(G.lives>0)this.reset();return}
      }
    }
    if(m.pel.size===0&&m.dots.size===0){m.round++;addPts(50);pop(W/2,170,'Alles eingesammelt! +50  Runde '+m.round,'#ffcf1f',30);SFX.win();this.fill()}
  },
  drawBg(){
    ctx.fillStyle='#5f8f4a';ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#6d9c55';for(let i=0;i<40;i++){ctx.beginPath();ctx.ellipse((i*137)%W,(i*71)%H,60,20,0,0,7);ctx.fill()}
    for(let r=0;r<12;r++)for(let c=0;c<23;c++){const ch=MZ[r][c],x=MX+c*MC,y=MY+r*MC;
      if(ch==='#'){ctx.fillStyle='#2f5e33';ctx.fillRect(x,y,MC,MC);const k=(c*7+r*13)%3;ctx.fillStyle=k?'#3f7a3e':'#4a8a44';ctx.beginPath();ctx.arc(x+MC*.3,y+MC*.4,10,0,7);ctx.arc(x+MC*.7,y+MC*.62,11,0,7);ctx.fill();ctx.fillStyle='#ffffff18';ctx.beginPath();ctx.arc(x+MC*.26,y+MC*.32,4,0,7);ctx.fill()}
      else if(ch==='H'){ctx.fillStyle='#7a5a3a';ctx.fillRect(x,y,MC,MC)}
      else{ctx.fillStyle='#6b7177';ctx.fillRect(x,y,MC,MC);ctx.fillStyle='#e8e2c8';
        const h=mzOpen(c-1,r)||mzOpen(c+1,r),v=mzOpen(c,r-1)||mzOpen(c,r+1);if(h&&!v)ctx.fillRect(x+8,y+MC/2-1,MC-16,2);else if(v&&!h)ctx.fillRect(x+MC/2-1,y+8,2,MC-16)}}
  },
  draw(){
    const m=G.m,th=G.L.th;
    if(!this.bg){const c=document.createElement('canvas');c.width=W*2;c.height=H*2;const real=ctx;ctx=c.getContext('2d');ctx.scale(2,2);try{this.drawBg()}finally{ctx=real}this.bg=c}
    ctx.drawImage(this.bg,0,0,W,H);
    ctx.fillStyle='#ffffffcc';ctx.font='400 22px "Lilita One",sans-serif';ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.fillText('Unterwegs im Bergischen',MX,MY-14);
    for(const[k,n]of m.pel){const[c,r]=k.split(',').map(Number),x=MX+(c+.5)*MC,y=MY+(r+.5)*MC+Math.sin(tclock*3+c)*1.5;
      ctx.fillStyle='#0004';ctx.fillRect(x-12,y+7,26,4);ctx.fillStyle='#8a5a2b';rr(x-13,y-6,26,16,3);ctx.fill();ctx.fillStyle='#a8703a';rr(x-13,y-12,26,9,4);ctx.fill();
      ctx.fillStyle='#ffcf1f';ctx.fillRect(x-13,y-4,26,3);ctx.fillRect(x-2,y-5,4,6);ctx.fillStyle='#2f7fb5';ctx.beginPath();ctx.arc(x,y+4,3,0,7);ctx.fill();
      ctx.font='800 11px Nunito,sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#0b1e24';ctx.strokeText(n,x,y-15);ctx.fillStyle='#fff';ctx.fillText(n,x,y-15)}
    for(const k of m.dots){const[c,r]=k.split(',').map(Number),x=MX+(c+.5)*MC,y=MY+(r+.5)*MC;ctx.fillStyle='#4a4f54';ctx.fillRect(x-7,y-7,14,14);ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(x,y,4.5,0,7);ctx.fill();ctx.fillStyle='#4a4f54';ctx.beginPath();ctx.arc(x,y,1.8,0,7);ctx.fill()}
    for(const k of m.pow){const[c,r]=k.split(',').map(Number),x=MX+(c+.5)*MC,y=MY+(r+.5)*MC,s=1+Math.sin(tclock*6)*.12;ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='#ffcf1f';rr(-12,-6,18,10,3);ctx.fill();ctx.fillRect(-6,2,6,9);ctx.fillStyle='#8fd0ef';ctx.beginPath();ctx.arc(10,-1,4,0,7);ctx.fill();ctx.restore()}
    if(m.duck)drawDuck({x:MX+11.5*MC,y:MY+3.6*MC,vx:1});
    for(const r of m.rats){const rx=r.cx+(r.dir?DIRS[r.dir][0]*r.p:0),ry=r.cy+(r.dir?DIRS[r.dir][1]*r.p:0);ctx.save();
      const scared=m.fright&&(m.fright>1.5||Math.sin(tclock*20)>0);
      ctx.translate(MX+(rx+.5)*MC,MY+(ry+.62)*MC);ctx.scale(.75,.75);drawRat({x:0,y:0,vx:r.dir==='left'?-1:1});if(!m.fright){ctx.fillStyle=['#ff3b30','#ff7ac8','#38c8ff','#ff9f1a'][r.i];ctx.beginPath();ctx.arc(r.dir==='left'?-10:10,-14,5,0,7);ctx.fill()}if(scared){ctx.globalAlpha=.55;ctx.fillStyle='#4aa8ff';ctx.beginPath();ctx.ellipse(0,-8,26,14,0,0,7);ctx.fill();ctx.globalAlpha=1}ctx.restore()}
    const d=m.d,dx=d.cx+(d.dir?DIRS[d.dir][0]*d.p:0),dy=d.cy+(d.dir?DIRS[d.dir][1]*d.p:0);
    if(G.inv>0&&Math.sin(tclock*30)>0)ctx.globalAlpha=.4;
    drawDirkS(MX+(dx+.5)*MC,MY+(dy+.5)*MC+15,.33,{face:d.face,run:d.dir?tclock*14:0,tool:m.fright?'spritze':undefined});ctx.globalAlpha=1;
    drawParts();
  },
  hud(){const m=G.m,left=m.pel.size;return{label:'Runde '+m.round+': Kleinteile und Truhen',frac:1-(left+m.dots.size)/(m.total+m.dtotal),good:1,text:'Truhen '+(m.total-left)+' / '+m.total}}
};
