/* ---------- Zustand ---------- */
let G=null,state='menu',muted=ls.get('dirk-mute',false),last=performance.now(),tclock=0;
let name=ls.get('dirk-name','');
let hsDocs=[],db=null,dbReady=false;
const inp={left:0,right:0,up:0,down:0,a:0};
const BTN={left:{x:54,y:468,r:36,t:'◀'},right:{x:170,y:468,r:36,t:'▶'},up:{x:112,y:408,r:30,t:'▲'},down:{x:112,y:516,r:24,t:'▼'},a:{x:888,y:470,r:46,t:'A'}};
function addPts(n){G.score=Math.max(0,G.score+n);G.lvScore+=n}
function drawParts(){for(const q of G.parts){ctx.globalAlpha=Math.max(0,Math.min(1,q.life));ctx.fillStyle=q.col;ctx.beginPath();ctx.arc(q.x,q.y,q.smoke?q.r*(2-q.life):q.r,0,7);ctx.fill()}ctx.globalAlpha=1}
function hurt(msg){
  if(G.inv>0)return false;G.lives--;G.inv=1.6;G.red=1;SFX.miss();beep(110,.25,'square',.06,-40);
  if(msg)pop(W/2,150,msg,'#ff8a5c',26);
  if(G.lives<=0)lose('Dirk ist die Puste ausgegangen.');
  return true;
}

/* ---------- Spielablauf ---------- */
function newGame(){G={lv:0,score:0,fixed:0,practice:false};startLevel(0)}
function practice(i){G={lv:i,score:0,fixed:0,practice:true};startLevel(i)}
function startLevel(i){
  const L=LEVELS[i];G.lv=i;G.L=L;G.M=MODES[L.mode];G.time=L.timer?L.time:0;G.lvFixed=0;G.lvScore=0;G.endMsg='';G.parts=[];G.pops=[];
  G.intro=1;G.go=false;G.flash=0;G.red=0;G.inv=0;G.lives=3;G.done=false;
  for(const k in inp)inp[k]=0;
  G.M.init(L);state='play';ov.classList.remove('on');playMusic(L.mode);
}
function win(bonus=50,msg){if(G.done)return;G.done=true;setTimeout(()=>levelDone(bonus),700);SFX.win();pop(W/2,200,msg||'Geschafft!',msg?'#ffcf1f':'#7dff9b',48)}
function lose(msg){if(G.done)return;if(G.M.endless){G.endMsg=msg;win(0,'Schicht vorbei!');return}G.done=true;G.loseMsg=msg;setTimeout(()=>{if(!G.practice&&G.lv<LEVELS.length-1)levelFailed();else endGame(false)},900);SFX.fail()}
// Im Spiel geht es nach einer Niederlage trotzdem weiter, nur ohne Level-Bonus
function quitRun(){if(!G||G.practice)return;G.done=true;G.loseMsg='Dirk macht heute etwas früher Feierabend.';endGame(false)}
function levelFailed(){
  playMusic('menu');state='between';const N=LEVELS[G.lv+1];
  showOv(`<div class="card"><h2>Dirk hat Feierabend!</h2>
   <p>${esc(G.loseMsg||'')} Level ${G.lv+1} ist nicht ganz geschafft, aber am nächsten Morgen geht es weiter.</p>
   <div class="stats"><span>Punkte in diesem Level</span><b>${G.lvScore}</b><span>Punkte gesamt</span><b>${G.score}</b></div>
   <p class="note">Als Nächstes: Level ${G.lv+2}, ${esc(N.name)} (${esc(N.short)})</p>
   <div class="row"><button id="go">Weiter zu Level ${G.lv+2}</button><button class="ghost" id="quit" style="color:#eef6f7">Aufhören und Punkte speichern</button></div></div>`);
  document.getElementById('quit').onclick=quitRun;
  document.getElementById('go').onclick=()=>startLevel(G.lv+1);
}
function update(dt){
  if(state!=='play')return;
  for(const q of G.parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=(q.g||0)*dt;q.life-=dt*(q.fade||1.4)}
  G.parts=G.parts.filter(q=>q.life>0).slice(-500);
  for(const q of G.pops){q.y-=40*dt;q.life-=dt*.9}G.pops=G.pops.filter(q=>q.life>0);
  G.flash=Math.max(0,G.flash-dt*2.5);G.red=Math.max(0,G.red-dt*2);G.inv=Math.max(0,G.inv-dt);
  if(G.intro>0){if(G.go)G.intro-=dt;return}
  if(G.done)return;
  if(G.L.timer){G.time-=dt;if(G.time<=0){G.time=0;if(G.M.survive)win(G.M.bonus?G.M.bonus():50,'Feierabend-Glocke!');else lose('Die Zeit ist abgelaufen.');return}}else G.time+=dt;
  G.M.update(dt);
}
function levelDone(bonus){
  playMusic('menu');
  addPts(bonus);
  if(G.practice){
    state='between';
    showOv(`<div class="card"><h2>Level ${G.lv+1} ${G.endMsg?'– Schicht vorbei!':'geschafft!'}</h2><p>${esc((G.endMsg?G.endMsg+' ':'')+(G.L.done||''))}</p><p class="note">Übungsrunde, die Punkte zählen nicht für die Bestenliste.</p>
     <div class="stats"><span>Punkte in diesem Level</span><b>${G.lvScore}</b></div>
     <div class="row"><button id="again">Nochmal</button>${G.lv<LEVELS.length-1?'<button id="nextp">Nächstes Level üben</button>':''}<button class="ghost" id="tomenu" style="color:#eef6f7">Zur Auswahl</button></div></div>`);
    document.getElementById('again').onclick=()=>practice(G.lv);document.getElementById('tomenu').onclick=menu;
    const n=document.getElementById('nextp');if(n)n.onclick=()=>practice(G.lv+1);
    return;
  }
  if(G.lv>=LEVELS.length-1){endGame(true,bonus);return}
  state='between';
  const N=LEVELS[G.lv+1];
  showOv(`<div class="card"><h2>Level ${G.lv+1} ${G.endMsg?'– Schicht vorbei!':'geschafft!'}</h2>
   <p>${esc((G.endMsg?G.endMsg+' ':'')+(G.L.done||''))}</p>
   <div class="stats"><span>Punkte in diesem Level</span><b>${G.lvScore}</b><span>davon Level-Bonus</span><b>+${bonus}</b><span>Punkte gesamt</span><b>${G.score}</b></div>
   <p class="note">Als Nächstes: Level ${G.lv+2}, ${esc(N.name)} (${esc(N.short)})</p>
   <div class="row"><button id="go">Weiter zu Level ${G.lv+2}</button><button class="ghost" id="quit" style="color:#eef6f7">Aufhören und Punkte speichern</button></div></div>`);
  document.getElementById('quit').onclick=quitRun;
  document.getElementById('go').onclick=()=>startLevel(G.lv+1);
}

/* ---------- Eingabe ---------- */
let view={s:1,ox:0,oy:0};
function toWorld(e){const r=cv.getBoundingClientRect();return{x:((e.clientX-r.left)*(cv.width/r.width)-view.ox)/view.s,y:((e.clientY-r.top)*(cv.height/r.height)-view.oy)/view.s}}
const ptrBtn=new Map();
function btnAt(p){const bs=G&&G.M.btns;if(!bs)return null;for(const id of bs){const b=BTN[id];if(Math.hypot(p.x-b.x,p.y-b.y)<b.r+10)return id}return null}
function pressBtn(id){if(!inp[id]){inp[id]=1;G.M.press&&G.M.press(id)}}
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{
  e.preventDefault();if(state==='play'&&G&&G.intro>0){goPlay();return}if(state!=='play'||G.intro>0||G.done)return;
  try{cv.setPointerCapture(e.pointerId)}catch{}
  const p=toWorld(e);
  if(e.button===2){pressBtn('a');inp.a=0;return}
  const b=btnAt(p);if(b){ptrBtn.set(e.pointerId,b);pressBtn(b);return}
  ptrBtn.set(e.pointerId,'__');G.M.down&&G.M.down(p,e);
});
cv.addEventListener('pointermove',e=>{if(state!=='play'||!G)return;const p=toWorld(e);if(ptrBtn.get(e.pointerId)==='__'||e.pointerType==='mouse')G.M.move&&G.M.move(p,ptrBtn.has(e.pointerId))});
function ptrEnd(e){const b=ptrBtn.get(e.pointerId);ptrBtn.delete(e.pointerId);if(!G||state!=='play')return;if(b&&b!=='__'){inp[b]=0;G.M.release&&G.M.release(b)}else if(b==='__'){G.M.up&&G.M.up(toWorld(e))}}
cv.addEventListener('pointerup',ptrEnd);cv.addEventListener('pointercancel',ptrEnd);
const KEYS={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'a',KeyX:'a',KeyR:'a',Enter:'a'};
addEventListener('keydown',e=>{const id=KEYS[e.code];if(!id||state!=='play'||!G)return;e.preventDefault();if(G.intro>0){if(id==='a')goPlay();return}if(G.done||e.repeat)return;pressBtn(id)});
function goPlay(){if(!G.go){G.go=true;G.intro=.6;SFX.reload()}}
function timeBonus(){return Math.max(20,Math.round(G.L.timer?G.time:G.L.time-G.time))}
addEventListener('keyup',e=>{const id=KEYS[e.code];if(!id||!G)return;inp[id]=0;G.M.release&&state==='play'&&G.M.release(id)});
addEventListener('blur',()=>{for(const k in inp)inp[k]=0});

/* ---------- Zeichnen ---------- */
function drawBtns(){
  const bs=G.M.btns;if(!bs)return;
  for(const id of bs){const b=BTN[id];ctx.globalAlpha=inp[id]?.75:.42;ctx.fillStyle='#0b1e24';ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,7);ctx.fill();
    ctx.globalAlpha=inp[id]?1:.8;ctx.strokeStyle='#ffcf1f';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';
    const t=id==='a'?(G.M.aLabel||'A'):b.t;ctx.font=id==='a'?'800 15px Nunito,sans-serif':'800 22px Nunito,sans-serif';ctx.fillText(t,b.x,b.y+1)}
  ctx.globalAlpha=1;
}
function heart(x,y,on){ctx.fillStyle=on?'#ff4d5a':'#ffffff30';ctx.beginPath();ctx.moveTo(x,y+6);ctx.bezierCurveTo(x-12,y-2,x-6,y-12,x,y-5);ctx.bezierCurveTo(x+6,y-12,x+12,y-2,x,y+6);ctx.fill()}
function drawHUD(){
  const L=G.L;
  ctx.fillStyle='#0b1e24b0';rr(10,10,200,58,12);ctx.fill();
  ctx.fillStyle='#ffcf1f';ctx.font='400 28px "Lilita One",sans-serif';ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.fillText(G.score,22,44);
  ctx.fillStyle='#cfe0e3';ctx.font='700 13px Nunito,sans-serif';ctx.fillText(G.practice?'Punkte (Übung)':'Punkte',22,60);
  ctx.fillStyle='#0b1e24b0';rr(W/2-130,10,260,58,12);ctx.fill();
  ctx.textAlign='center';ctx.fillStyle='#cfe0e3';ctx.font='700 13px Nunito,sans-serif';ctx.fillText('Level '+(G.lv+1)+': '+L.name,W/2,28);
  if(L.timer){const tl=Math.max(0,Math.ceil(G.time));ctx.fillStyle=tl<=10&&Math.sin(tclock*8)>0?'#ff6b5c':'#fff';ctx.font='400 28px "Lilita One",sans-serif';ctx.fillText(tl+' s',W/2,58)}
  else{ctx.fillStyle='#fff';ctx.font='400 26px "Lilita One",sans-serif';ctx.fillText(L.short,W/2,58)}
  ctx.fillStyle='#0b1e24b0';rr(W-230,10,220,58,12);ctx.fill();
  const h=G.M.hud();ctx.textAlign='left';ctx.fillStyle='#cfe0e3';ctx.font='700 13px Nunito,sans-serif';ctx.fillText(h.label,W-218,28);
  if(h.frac!=null){ctx.fillStyle='#ffffff22';rr(W-218,36,196,18,9);ctx.fill();const o=h.frac;ctx.fillStyle=h.good?'#6fbf73':o>.75?'#ff3b30':o>.45?'#ff9f1a':'#6fbf73';rr(W-218,36,Math.max(18,196*Math.min(1,o)),18,9);ctx.fill();
    if(h.text){ctx.fillStyle='#fff';ctx.textAlign='right';ctx.font='800 13px Nunito,sans-serif';ctx.fillText(h.text,W-26,50)}}
  else{ctx.fillStyle='#fff';ctx.font='400 22px "Lilita One",sans-serif';ctx.fillText(h.text||'',W-218,56)}
  if(G.M.lives){for(let i=0;i<3;i++)heart(W-42-i*24,h.frac!=null?84:46,i<G.lives)}
}
function drawTitleCard(){
  const L=G.L;
  ctx.fillStyle='#0b1e24e0';ctx.fillRect(0,110,W,330);ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle='#ffcf1f';
  drawTitle('Level '+(G.lv+1)+': '+L.name,170,900,44);
  ctx.fillStyle='#ffe9a0';ctx.font='italic 700 20px Nunito,sans-serif';let y=wrapText(L.sub,W/2,208,820,26);
  ctx.fillStyle='#cfe0e3';ctx.font='700 17px Nunito,sans-serif';y=wrapText(L.tip,W/2,y+38,820,23);
  ctx.fillStyle='#ffcf1f';ctx.font='400 30px "Lilita One",sans-serif';if(G.go)ctx.fillText('Los!',W/2,Math.min(425,y+48));else{const by=Math.min(400,y+22),pl=1+Math.sin(tclock*5)*.04;ctx.save();ctx.translate(W/2,by+22);ctx.scale(pl,pl);ctx.fillStyle='#ffcf1f';rr(-150,-24,300,48,24);ctx.fill();ctx.fillStyle='#0b1e24';ctx.font='400 26px "Lilita One",sans-serif';ctx.fillText('▶ Los geht\'s!',0,9);ctx.restore();ctx.fillStyle='#cfe0e3';ctx.font='700 13px Nunito,sans-serif';ctx.fillText('Antippen oder Leertaste drücken',W/2,Math.min(436,by+62))}
}
function render(){
  const r=stage.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1),cw=Math.round(r.width*dpr),ch=Math.round(r.height*dpr);
  if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}
  const s=Math.min(cw/W,ch/H);view={s,ox:(cw-W*s)/2,oy:(ch-H*s)/2};
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#173a44';ctx.fillRect(0,0,cw,ch);
  const sh=G&&G.red>0?G.red*4:0;
  ctx.setTransform(s,0,0,s,view.ox+rnd(-sh,sh),view.oy+rnd(-sh,sh));
  ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();
  if(!G){drawScene(LEVELS[0]);drawCatwalk();drawDirkS(480+Math.sin(tclock*.5)*60,532,1.2,{swing:Math.max(0,Math.sin(tclock*2)),face:Math.cos(tclock*.5)>0?1:-1});ctx.restore();return}
  G.M.draw();
  if(G.flash>0){ctx.fillStyle=`rgba(255,255,240,${G.flash*.55})`;ctx.fillRect(0,0,W,H)}
  if(G.red>0){ctx.fillStyle=`rgba(255,40,40,${G.red*.25})`;ctx.fillRect(0,0,W,H)}
  for(const q of G.pops){ctx.globalAlpha=Math.min(1,q.life*1.5);ctx.font=`400 ${q.size}px "Lilita One",sans-serif`;ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.lineWidth=5;ctx.strokeStyle='#0b1e24';ctx.strokeText(q.text,q.x,q.y);ctx.fillStyle=q.col;ctx.fillText(q.text,q.x,q.y)}ctx.globalAlpha=1;
  if(state==='play'&&G.intro<=0)drawBtns();
  drawHUD();
  if(state==='play'&&G.intro>0)drawTitleCard();
  ctx.restore();
}
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;tclock+=dt;try{update(dt);render()}catch(err){console.error(err)}requestAnimationFrame(loop)}

/* ---------- Bildschirme ---------- */
function showOv(html){ov.innerHTML=html;ov.classList.add('on');ov.scrollTop=0}
function hsHTML(){return hsDocs.length?`<ol class="hslist">${hsList()}</ol>`:'<p class="note">Noch keine Einträge. Sei die oder der Erste!</p>'}
function hsList(){return hsDocs.slice(0,10).map(h=>`<li><span class="n">${esc(h.name||'Unbekannt')}<span class="l">Level ${esc(h.level||1)}</span></span><span class="s">${esc(h.score)}</span></li>`).join('')}
function menu(){
  state='menu';G=null;playMusic('menu');
  showOv(`<div class="card"><h2>Dirk und die Pumpen</h2>
  <p>Dirks letzte Woche vor dem Ruhestand, und ausgerechnet jetzt spielen die Kläranlagen verrückt! Hilf ihm von Notfall zu Notfall. Jede Kläranlage ist ein anderes Spiel, und am Ende wartet der Ruhestand.</p>
  <form id="f"><label for="nm">Dein Name für die Bestenliste</label><div class="row" style="margin-top:6px"><input id="nm" maxlength="16" autocomplete="nickname" placeholder="z. B. Papa" value="${esc(name)}"><button type="submit">Alle 10 Level spielen</button></div></form>
  <h3 style="margin:18px 0 6px;font:400 20px 'Lilita One',sans-serif;color:#ffcf1f">Einzelnes Level üben</h3>
  <p class="note" style="margin:0 0 8px">Ohne Bestenliste, zum Anschauen und Ausprobieren.</p>
  <div class="lvgrid">${LEVELS.map((l,i)=>`<button type="button" class="ghost lvb" data-i="${i}"><b>${i+1}</b> ${esc(l.name.replace('Kläranlage ',''))}<small>${esc(l.short)}</small></button>`).join('')}</div></div>`);
  const getName=()=>{name=document.getElementById('nm').value.trim().slice(0,16)||'Anonym';ls.set('dirk-name',name);try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}};
  document.getElementById('f').onsubmit=e=>{e.preventDefault();getName();if(touchDev&&!isFull())enterFull();newGame()};
  ov.querySelectorAll('.lvb').forEach(b=>b.onclick=()=>{getName();if(touchDev&&!isFull())enterFull();practice(+b.dataset.i)});
}
async function endGame(won,bonus=0){
  playMusic('menu');
  state='over';
  if(G.practice&&!won){
    showOv(`<div class="card"><h2>Dirk hat Feierabend!</h2><p>${esc(G.loseMsg||'')} Übungsrunde, nichts wird gespeichert.</p>
     <div class="row"><button id="again">Nochmal versuchen</button><button class="ghost" id="tomenu" style="color:#eef6f7">Zur Auswahl</button></div></div>`);
    document.getElementById('again').onclick=()=>practice(G.lv);document.getElementById('tomenu').onclick=menu;return;
  }
  const score=G.score,level=G.lv+1,localBest=ls.get('dirk-best',0);if(score>localBest)ls.set('dirk-best',score);
  showOv(`<div class="card"><h2>${won?'Jetzt kann Dirk beruhigt in den Ruhestand!':'Dirk hat Feierabend!'}</h2>
  <p>${won?'Alle 10 Kläranlagen laufen wie geschmiert, und in Krummenohl ist alles in Ordnung. Danke für all die Jahre, Dirk!':esc(G.loseMsg||'')+' Für heute ist Schluss, morgen geht es weiter!'}</p>
  ${won?`<p class="note">Gerettet: ${LEVELS.map(l=>esc(l.name.replace('Kläranlage ',''))).join(', ')}</p>`:''}
  <div class="big">${score} Punkte</div>
  <div class="stats" style="margin-top:10px"><span>Erreichtes Level</span><b>${level} von ${LEVELS.length}</b><span>Dein persönlicher Rekord</span><b>${Math.max(score,localBest)}</b></div>
  <p class="note" id="saveNote">Speichere in der Bestenliste …</p>
  <div id="ovhs">${hsHTML()}</div>
  <div class="row"><button id="again">Nochmal spielen</button><button class="ghost" id="tomenu" style="color:#eef6f7">Zum Menü</button></div></div>`);
  document.getElementById('again').onclick=newGame;document.getElementById('tomenu').onclick=menu;
  document.getElementById('saveNote').textContent=await saveScore(score,level);
}
function paintHS(){
  document.querySelectorAll('.below ol.hslist').forEach(o=>o.innerHTML=hsList());
  const st=document.getElementById('hsState');st.style.display=hsDocs.length?'none':'block';
  if(dbReady&&!hsDocs.length)st.textContent='Noch keine Einträge. Spiel eine Runde und trag dich als Erste oder Erster ein!';
  const oh=document.getElementById('ovhs');if(oh)oh.innerHTML=hsHTML();
}
/* Bestenliste: auf GitHub Pages über Supabase, im Claude-Artefakt über dessen eingebaute Datenbank. */
const SUPA={url:'https://yybzyfbsfxoucppizfry.supabase.co',key:'sb_publishable_CgyK1t0wmq-Nj3ouvhsz6w_dTXW2gFj'};
const supaH=()=>SUPA.key.startsWith('sb_')?{apikey:SUPA.key,'Content-Type':'application/json'}:{apikey:SUPA.key,Authorization:'Bearer '+SUPA.key,'Content-Type':'application/json'};
async function supaLoad(){
  try{const r=await fetch(SUPA.url+'/rest/v1/highscores?select=name,score,level&order=score.desc&limit=20',{headers:supaH()});if(!r.ok)throw 0;
    hsDocs=(await r.json()).filter(h=>h&&typeof h.score==='number');dbReady=true;paintHS();return true}
  catch{if(SUPA.url)document.getElementById('hsState').textContent='Bestenliste ist gerade nicht erreichbar.';return false}
}
async function saveScore(score,level){
  if(score<=0)return'0 Punkte kommen nicht in die Bestenliste.';
  const twentieth=hsDocs.length>=20?hsDocs[19].score:-1;
  if(score<=twentieth)return'Für die Top 20 hat es diesmal nicht gereicht. Gleich nochmal?';
  const entry={name:name||'Anonym',score,level};
  if(SUPA.url){
    try{const r=await fetch(SUPA.url+'/rest/v1/highscores',{method:'POST',headers:{...supaH(),Prefer:'return=minimal'},body:JSON.stringify(entry)});if(!r.ok)throw 0;
      const rank=hsDocs.filter(h=>h.score>score).length+1;await supaLoad();return'Eingetragen! Du stehst auf Platz '+rank+'.'}
    catch{return'Speichern hat nicht geklappt. Dein Rekord bleibt auf diesem Gerät.'}
  }
  if(!db)return'Globale Bestenliste gerade nicht erreichbar. Dein Rekord ist nur auf diesem Gerät gespeichert.';
  try{await db.collection('highscores').add({...entry,at:Date.now()});
    const rank=hsDocs.filter(h=>h.score>score).length+1;return'Eingetragen! Du stehst auf Platz '+rank+'.'}
  catch(e){return e&&e.code==='invalid_argument'?'Du darfst hier nur mitlesen. Bitte die Besitzerin, dich als Mitwirkende/n freizugeben.':e&&e.code==='quota_exceeded'?'Die Bestenliste ist voll.':'Speichern hat nicht geklappt. Dein Rekord bleibt auf diesem Gerät.'}
}
async function initDB(tries=0){
  if(SUPA.url&&tries===0){if(await supaLoad()){setInterval(()=>{if(state!=='play')supaLoad()},30000);return}
    if(!/claude/.test(location.hostname))return;SUPA.url=''}
  if(!window.claude||!window.claude.use){if(tries<10)setTimeout(()=>initDB(tries+1),500);else noDB();return}
  try{db=await window.claude.use('db')}catch{db=null}
  if(!db){noDB();return}
  const timer=setTimeout(()=>{if(!dbReady){document.getElementById('hsState').textContent='Bestenliste ist gerade nicht erreichbar.'}},10000);
  db.collection('highscores').orderBy('score','desc').limit(20).onSnapshot(s=>{
    hsDocs=s.docs.map(d=>d.data()).filter(h=>h&&typeof h.score==='number');
    if(!s.metadata.fromCache){dbReady=true;clearTimeout(timer)}paintHS();
  },()=>{clearTimeout(timer);document.getElementById('hsState').textContent='Bestenliste ist gerade nicht erreichbar.'});
}
function noDB(){const b=ls.get('dirk-best',0);document.getElementById('hsState').innerHTML='Die globale Bestenliste gibt es auf <a href="https://bistromatics.github.io/pumpen.dirk/" target="_blank" rel="noopener">bistromatics.github.io/pumpen.dirk</a>. Dein Rekord auf diesem Gerät: '+b+' Punkte.'}

/* ---------- Buttons ---------- */
const mb=document.getElementById('mute');const setM=()=>{mb.textContent=muted?'Ton aus':'Ton an'};setM();
mb.onclick=()=>{muted=!muted;ls.set('dirk-mute',muted);setM();refreshMusic()};
const mub=document.getElementById('music');const setMu=()=>{mub.textContent=musOn?'Musik an':'Musik aus'};setMu();
mub.onclick=()=>{musOn=!musOn;ls.set('dirk-music',musOn);setMu();refreshMusic()};
addEventListener('pointerdown',()=>{try{if(ac&&ac.state==='suspended')ac.resume();else if(!ac&&musOn&&!muted)refreshMusic()}catch{}},{capture:true});
// Vollbild: echtes Vollbild, wo möglich, sonst (iPhone) füllt das Spiel einfach den ganzen Bildschirm
const isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)||document.body.classList.contains('full');
async function enterFull(){
  const el=document.documentElement;
  try{if(el.requestFullscreen)await el.requestFullscreen({navigationUI:'hide'});else if(el.webkitRequestFullscreen)el.webkitRequestFullscreen();}catch{}
  document.body.classList.add('full');
  try{await screen.orientation.lock('landscape')}catch{}
  setTimeout(()=>scrollTo(0,0),50);
}
async function exitFull(){document.body.classList.remove('full');try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.webkitFullscreenElement)document.webkitExitFullscreen()}catch{}}
document.getElementById('fs').onclick=()=>{isFull()?exitFull():enterFull()};
document.getElementById('fsx').onclick=e=>{e.stopPropagation();exitFull()};
function quitBtn(e){e.stopPropagation();if(!G||state==='menu'||state==='over')return;if(G.practice){menu();return}if(confirmQuit())quitRun()}
document.getElementById('quitx').onclick=quitBtn;document.getElementById('quith').onclick=quitBtn;
function confirmQuit(){return window.confirm?confirm('Aufhören und Punkte in der Bestenliste speichern?'):true}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)document.body.classList.remove('full')});
const touchDev=matchMedia('(pointer:coarse)').matches;

menu();initDB();requestAnimationFrame(loop);
