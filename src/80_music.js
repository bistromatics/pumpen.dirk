/* ---------- Hintergrundmusik: eigene Chiptune-Stücke im Handheld-Stil ---------- */
// Jedes Stück: Tempo, Melodie in Achteln (Note, '-' halten, '.' Pause), ein Akkord pro Takt, Bass- und Schlagzeugmuster.
const SONGS={
  menu:{bpm:110,chords:'C Em F G C Am Dm-G C',bass:'r.f.r.f.',drum:'k.h.s.h.',
    lead:'E5 - G5 - C6 - B5 A5 | G5 - - - E5 - D5 - | F5 - A5 - D6 - C6 B5 | A5 - - - G5 - . . | E5 - G5 - C6 - D6 E6 | D6 - C6 - A5 - G5 - | F5 E5 D5 - G5 - B5 - | C6 - - - . . . .'},
  pump:{bpm:150,chords:'F C F C F Dm C F',bass:'r.f.r.f.',drum:'k.s.k.s.',
    lead:'C5 F5 A5 F5 C6 - A5 - | Bb5 G5 E5 G5 C6 - - . | A5 F5 C5 F5 A5 - G5 F5 | E5 G5 C5 E5 F5 - . . | C5 F5 A5 C6 D6 - C6 Bb5 | A5 - G5 - F5 - D5 - | C5 E5 G5 Bb5 A5 G5 F5 E5 | F5 - C5 - F5 - . .'},
  maze:{bpm:160,chords:'Am F Dm E Am C Dm-E Am',bass:'rRrRrRrR',drum:'khshkhsh',
    lead:'A4 C5 E5 A5 G5 E5 C5 E5 | F5 A5 C6 A5 G5 - E5 - | D5 F5 A5 D6 C6 A5 F5 A5 | E5 G#5 B5 E6 D6 - B5 - | A4 C5 E5 A5 B5 C6 B5 A5 | G5 E5 C5 E5 F5 - D5 - | E5 - A5 - G#5 - B5 - | A5 - E5 - A4 - . .'},
  climb:{bpm:130,chords:'Dm C Dm C Dm Bb Gm-A Dm',bass:'r.r.f.r.',drum:'k.hsk.hs',
    lead:'D5 . D5 F5 . E5 D5 . | C5 . A4 . C5 D5 - . | D5 . D5 F5 . G5 A5 . | G5 F5 E5 C5 D5 - - . | A5 . A5 G5 . F5 E5 . | F5 . D5 . E5 C5 - . | D5 F5 A5 C6 Bb5 A5 G5 E5 | D5 - - . D4 . . .'},
  kart:{bpm:176,chords:'G C D D G C D G',bass:'rRrRrRrR',drum:'khshkhsh',
    lead:'G5 - B5 - D6 - B5 - | C6 - B5 A5 G5 - E5 - | F#5 - A5 - D6 - C6 - | B5 A5 G5 F#5 A5 - - - | G5 - B5 - D6 - G6 - | E6 - D6 C6 B5 - G5 - | A5 - B5 C6 D6 - F#5 - | G5 - - - G4 . . .'},
  snake:{bpm:124,chords:'Em C D B Em Am D Em',bass:'r..r..r.',drum:'k.h.s.h.',
    lead:'E5 G5 B5 G5 E5 G5 B5 G5 | C5 E5 G5 E5 C5 E5 G5 E5 | D5 F#5 A5 F#5 D5 F#5 A5 F#5 | B4 D#5 F#5 D#5 B4 D#5 F#5 A5 | E5 G5 B5 E6 D6 B5 G5 B5 | C6 B5 A5 G5 E5 G5 A5 - | F#5 A5 D6 A5 F#5 D5 F#5 A5 | G5 - F#5 - E5 - . .'},
  shoot:{bpm:112,chords:'Cm Cm Cm Ab Fm Ab-Bb Cm-G Cm',bass:'rrrrrrrr',drum:'k...s...',
    lead:'C5 - . C5 Eb5 - D5 - | C5 - . G4 Ab4 - G4 - | C5 - . C5 Eb5 - F5 - | G5 - - - Ab5 - G5 - | F5 - . Eb5 D5 - Eb5 - | F5 - . G5 Ab5 - G5 - | Eb5 D5 C5 D5 Eb5 - D5 - | C5 - - - . . . .'},
  match:{bpm:116,chords:'D G A D D G A D',bass:'r.f.R.f.',drum:'k.h.s.hh',
    lead:'F#5 A5 D6 - C#6 B5 A5 - | B5 - G5 - E5 - . . | E5 G5 C#6 - B5 A5 G5 - | F#5 - D5 - A4 - . . | F#5 A5 D6 - E6 D6 C#6 - | B5 D6 G6 - F#6 E6 D6 - | E6 - C#6 - A5 B5 C#6 - | D6 - - - . . . .'},
  blocks:{bpm:144,chords:'Gm D Gm D Cm Gm Cm-D Gm',bass:'r.f.r.f.',drum:'k.s.k.s.',
    lead:'G5 - D5 G5 Bb5 - A5 G5 | F#5 - D5 F#5 A5 - - . | G5 - Bb5 - D6 - C6 Bb5 | A5 G5 F#5 A5 G5 - - . | D6 - C6 Bb5 C6 - Bb5 A5 | Bb5 - A5 G5 A5 - D5 - | Eb5 - G5 - F#5 - A5 - | G5 - - - G4 . . .'},
  cross:{bpm:140,chords:'A E A E D A Bm-E A',bass:'r.r.f.f.',drum:'k.hsk.hs',
    lead:'A5 . E5 . A5 C#6 B5 A5 | B5 . E5 . G#5 - . . | A5 . E5 . A5 C#6 E6 C#6 | D6 C#6 B5 G#5 A5 - . . | F#5 . A5 . D6 - C#6 B5 | C#6 . E5 . A5 - . . | D5 F#5 B5 D6 C#6 B5 A5 G#5 | A5 - . . A4 . . .'},
  plat:{bpm:150,chords:'Bb F Cm Bb Bb Eb F Bb',bass:'rRfRrRfR',drum:'k.hsk.hs',
    lead:'F5 - Bb5 - D6 - C6 Bb5 | C6 - - A5 F5 - . . | G5 - C6 - Eb6 - D6 C6 | D6 - - Bb5 F5 - . . | Bb5 - D6 - F6 - Eb6 D6 | C6 - D6 - Eb6 - G5 - | A5 - C6 - F5 G5 A5 C6 | Bb5 - - - . . . .'}
};
const PCN={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function noteMidi(t){const m=/^([A-G])(#|b)?(\d)$/.exec(t);if(!m)return null;return 12*(+m[3]+1)+PCN[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)}
const mfreq=m=>440*Math.pow(2,(m-69)/12);
function prepSong(s){if(s.steps)return s;
  const lead=s.lead.split(/\s+/).filter(t=>t&&t!=='|');
  const bars=s.chords.split(' ');const bass=[];
  bars.forEach(b=>{const parts=b.split('-');for(let i=0;i<8;i++){const ch=parts[Math.floor(i*parts.length/8)];const m=/^([A-G])(#|b)?/.exec(ch);let root=36+PCN[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0);if(root<40)root+=12;
    const c=s.bass[i];bass.push(c==='r'?root:c==='R'?root+12:c==='f'?root+7:null)}});
  s.steps=lead.length;s.notes=[];
  for(let i=0;i<lead.length;i++){const m=noteMidi(lead[i]);if(m==null)continue;let len=1;while(lead[i+len]==='-')len++;s.notes[i]={m,len}}
  s.bassN=bass;return s}
let musOn=ls.get('dirk-music',true),mus={name:null,song:null,step:0,next:0,timer:null,out:null},noiseBuf=null;
function musOut(){if(!mus.out){mus.out=ac.createGain();mus.out.gain.value=1;mus.out.connect(ac.destination)}return mus.out}
function mNote(type,f,t,d,v){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.setValueAtTime(v*.75,t+Math.min(d*.5,.08));g.gain.linearRampToValueAtTime(0,t+d);
  o.connect(g);g.connect(musOut());o.start(t);o.stop(t+d+.02)}
function mNoise(t,d,v,hp){if(!noiseBuf){noiseBuf=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate);const a=noiseBuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;f.type='highpass';f.frequency.value=hp;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(musOut());s.start(t);s.stop(t+d+.02)}
function mKick(t){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(40,t+.12);
  g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(g);g.connect(musOut());o.start(t);o.stop(t+.17)}
function musTick(){
  if(!mus.song||!ac)return;const s=mus.song,sd=60/s.bpm/2;
  if(mus.next<ac.currentTime-.2)mus.next=ac.currentTime+.05;
  while(mus.next<ac.currentTime+.15){const i=mus.step%s.steps,t=mus.next;
    const n=s.notes[i];if(n)mNote('square',mfreq(n.m),t,n.len*sd*.92,.028);
    const b=s.bassN[i%s.bassN.length];if(b!=null)mNote('triangle',mfreq(b),t,sd*.85,.07);
    const d=s.drum[i%8];if(d==='k')mKick(t);else if(d==='s')mNoise(t,.12,.06,1200);else if(d==='h')mNoise(t,.04,.025,6000);
    mus.step++;mus.next+=sd}
}
function playMusic(name){
  if(name===mus.name&&mus.timer)return;stopMusic();mus.name=name;
  if(!musOn||muted||!SONGS[name])return;
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{return}
  mus.song=prepSong(SONGS[name]);mus.step=0;mus.next=ac.currentTime+.1;
  if(mus.out){mus.out.gain.cancelScheduledValues(ac.currentTime);mus.out.gain.setValueAtTime(1,ac.currentTime)}
  mus.timer=setInterval(musTick,40);musTick()}
function stopMusic(){if(mus.timer)clearInterval(mus.timer);mus.timer=null;
  if(mus.out&&ac){const o=mus.out;o.gain.setTargetAtTime(0,ac.currentTime,.05);mus.out=null;setTimeout(()=>{try{o.disconnect()}catch{}},400)}}
function refreshMusic(){const n=mus.name;mus.name=null;if(n)playMusic(n);else stopMusic()}
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)stopMusic();else refreshMusic()});
