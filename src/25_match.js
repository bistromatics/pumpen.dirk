/* ---------- Level 7: Drei gewinnt mit Ersatzteilen ---------- */
const MCOLS=8,MROWS=7,MS=58,MGX=(960-8*58)/2+60,MGY=100;
const PIECES=[
  (x,y)=>{ctx.strokeStyle='#ffcf1f';ctx.lineWidth=7;ctx.beginPath();ctx.arc(x,y,14,0,7);ctx.stroke()},                         // Dichtung
  (x,y)=>{ctx.fillStyle='#2f7fb5';ctx.beginPath();ctx.arc(x,y,17,0,7);ctx.fill();ctx.fillStyle='#cfe7f5';for(let i=0;i<3;i++){const a=i*2.09;ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,13,a,a+.7);ctx.fill()}}, // Pumpenrad
  (x,y)=>{ctx.fillStyle='#8fd0ef';ctx.beginPath();ctx.moveTo(x,y-18);ctx.quadraticCurveTo(x+16,y+4,x,y+15);ctx.quadraticCurveTo(x-16,y+4,x,y-18);ctx.fill();ctx.fillStyle='#fff8';ctx.beginPath();ctx.arc(x-4,y+2,4,0,7);ctx.fill()}, // Tropfen
  (x,y)=>{ctx.fillStyle='#c8322b';ctx.beginPath();ctx.arc(x,y,16,0,7);ctx.fill();ctx.fillStyle='#7a1a15';ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill();ctx.strokeStyle='#7a1a15';ctx.lineWidth=3;for(let i=0;i<4;i++){const a=i*1.57+.78;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*14,y+Math.sin(a)*14);ctx.stroke()}}, // Handrad
  (x,y)=>{ctx.fillStyle='#9aa4aa';ctx.fillRect(x-18,y-7,36,14);ctx.fillStyle='#6d777c';ctx.fillRect(x-20,y-10,7,20);ctx.fillRect(x+13,y-10,7,20)}, // Rohrstück
  (x,y)=>{ctx.fillStyle='#6fbf73';ctx.beginPath();for(let i=0;i<6;i++){const a=i*1.047;ctx.lineTo(x+Math.cos(a)*17,y+Math.sin(a)*17)}ctx.fill();ctx.fillStyle='#2f6b3a';ctx.beginPath();ctx.arc(x,y,6,0,7);ctx.fill()} // Mutter
];
MODES.match={
  init(){const m={g:[],sel:null,busy:0,got:0,combo:0};G.mt=m;
    for(let c=0;c<MCOLS;c++){m.g[c]=[];for(let r=0;r<MROWS;r++){let t;do{t=Math.floor(Math.random()*6)}while((c>1&&m.g[c-1][r].t===t&&m.g[c-2][r].t===t)||(r>1&&m.g[c][r-1].t===t&&m.g[c][r-2].t===t));m.g[c][r]={t,oy:-(MROWS-r)*MS-200*Math.random()}}}},
  cell(p){const c=Math.floor((p.x-MGX)/MS),r=Math.floor((p.y-MGY)/MS);return c>=0&&r>=0&&c<MCOLS&&r<MROWS?{c,r}:null},
  down(p){const m=G.mt;if(m.busy)return;const k=this.cell(p);this.drag={p,k};if(!k)return;
    if(m.sel&&Math.abs(m.sel.c-k.c)+Math.abs(m.sel.r-k.r)===1){this.swap(m.sel,k);m.sel=null;this.drag=null}else m.sel=k},
  move(p,held){if(!held||!this.drag||!this.drag.k||G.mt.busy)return;const dx=p.x-this.drag.p.x,dy=p.y-this.drag.p.y;if(Math.hypot(dx,dy)<24)return;
    const d=dirTo(dx,dy),[ox,oy]=DIRS[d],a=this.drag.k,b={c:a.c+ox,r:a.r+oy};this.drag=null;if(b.c>=0&&b.r>=0&&b.c<MCOLS&&b.r<MROWS){G.mt.sel=null;this.swap(a,b)}},
  up(){this.drag=null},
  swap(a,b){const m=G.mt,g=m.g,t=g[a.c][a.r];g[a.c][a.r]=g[b.c][b.r];g[b.c][b.r]=t;
    if(!this.find().length){const t2=g[a.c][a.r];g[a.c][a.r]=g[b.c][b.r];g[b.c][b.r]=t2;SFX.miss();pop(MGX+(b.c+.5)*MS,MGY+b.r*MS,'Passt nicht','#ff8a5c',20);return}
    beep(500,.05,'square',.03);m.combo=0;this.resolve()},
  find(){const g=G.mt.g,out=[];
    for(let r=0;r<MROWS;r++){let run=1;for(let c=1;c<=MCOLS;c++){if(c<MCOLS&&g[c][r]&&g[c-1][r]&&g[c][r].t===g[c-1][r].t)run++;else{if(run>=3)out.push({cells:Array.from({length:run},(_,i)=>[c-1-i,r])});run=1}}}
    for(let c=0;c<MCOLS;c++){let run=1;for(let r=1;r<=MROWS;r++){if(r<MROWS&&g[c][r]&&g[c][r-1]&&g[c][r].t===g[c][r-1].t)run++;else{if(run>=3)out.push({cells:Array.from({length:run},(_,i)=>[c,r-1-i])});run=1}}}
    return out},
  resolve(){const m=G.mt,ms=this.find();if(!ms.length){m.busy=0;return}
    m.busy=1;m.combo++;
    const kill=new Set();for(const mm of ms){for(const[c,r]of mm.cells)kill.add(c+','+r);m.got++;
      const big=mm.cells.length>=5,pts=big?100:10,[c,r]=mm.cells[0];addPts(pts);pop(MGX+(c+.5)*MS,MGY+r*MS,big?'+100 Superkombi!':m.combo>1?'+10 Kette!':'+10',big?'#ffe14d':'#7dff9b',big?28:22)}
    SFX.fix();
    for(const k of kill){const[c,r]=k.split(',').map(Number);burst(MGX+(c+.5)*MS,MGY+(r+.5)*MS,'#ffffff',6);m.g[c][r]=null}
    for(let c=0;c<MCOLS;c++){const col=m.g[c].filter(Boolean),miss=MROWS-col.length;const fresh=Array.from({length:miss},(_,i)=>({t:Math.floor(Math.random()*6),oy:-(miss)*MS-40}));
      const nc=fresh.concat(col);nc.forEach((p,r)=>{const old=m.g[c].indexOf(p);if(old>=0)p.oy+=(old-r)*MS});m.g[c]=nc}
    if(m.got>=G.L.goal)win(Math.round(G.time));
  },
  update(dt){const m=G.mt;let moving=false;
    for(const col of m.g)for(const p of col)if(p&&p.oy<0){p.oy=Math.min(0,p.oy+900*dt);moving=true}
    if(m.busy&&!moving){m.busy=0;this.resolve()}},
  draw(){
    const m=G.mt,th=G.L.th;
    drawSky(th);drawHills(th,0,300,22);ctx.fillStyle=th.ground;ctx.fillRect(0,420,W,120);
    ctx.fillStyle='#0b1e24c0';rr(MGX-12,MGY-12,MCOLS*MS+24,MROWS*MS+24,14);ctx.fill();
    ctx.save();ctx.beginPath();ctx.rect(MGX,MGY,MCOLS*MS,MROWS*MS);ctx.clip();
    for(let c=0;c<MCOLS;c++)for(let r=0;r<MROWS;r++){const x=MGX+c*MS,y=MGY+r*MS;ctx.fillStyle=(c+r)%2?'#ffffff10':'#ffffff1c';ctx.fillRect(x,y,MS,MS);
      const p=m.g[c][r];if(!p)continue;const sel=m.sel&&m.sel.c===c&&m.sel.r===r;
      if(sel){ctx.fillStyle='#ffcf1f55';rr(x+3,y+3,MS-6,MS-6,10);ctx.fill()}
      PIECES[p.t](x+MS/2,y+MS/2+p.oy)}
    ctx.restore();
    drawDirkS(110,500,1.1,{swing:Math.max(0,Math.sin(tclock*3))});
    ctx.fillStyle='#fff';ctx.font='800 15px Nunito,sans-serif';ctx.textAlign='center';wrapText('Drei gleiche Teile in einer Reihe reparieren eine Pumpe.',110,190,190,20);
    drawWeather(th);drawParts();
  },
  hud(){return{label:'Pumpen repariert',frac:G.mt.got/G.L.goal,good:1,text:G.mt.got+' / '+G.L.goal}}
};
