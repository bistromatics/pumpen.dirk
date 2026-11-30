/* ---------- Level ---------- */
const MODES={};
const DIRKX=58;
const LEVELS=[
 {mode:'pump',name:'Kläranlage Büchel',sub:'Ruppichteroth · Pumpen-Schießbude',th:'tag',pumps:4,time:40,iv:[1.6,2.6],max:3,leak:4.2,w:{leck:.8,motor:.2},
  tip:'Tippe auf Pumpen mit rotem Warnlicht. Werkzeugkasten oder Leertaste füllt Dichtungen nach.',
  sc:{basins:[R(250,265,140,28),R(650,262,120,25)],bld:[['haus',430]],trees:[40,95,800,850,905],hill:[16,1]}},
 {mode:'maze',name:'Kläranlage Winterscheid',sub:'Labyrinth durchs Oberbergische',th:'frueh',time:90,
  tip:'Sammle die Kläranlagen-Truhen in allen 13 Orten ein. Tippe in die Richtung oder wische (Pfeiltasten gehen auch). Ratten meiden, mit der Spülpistole kannst du sie wegspülen!'},
 {mode:'climb',name:'Kläranlage Schönenthal',sub:'Hoch zum Schieber, den Fässern ausweichen',th:'hitze',time:75,
  tip:'Laufen mit links/rechts, Leitern mit hoch/runter, springen mit dem Sprung-Knopf (Leertaste). Oben den Schieber zudrehen!'},
 {mode:'kart',name:'Kläranlage Marienheide-Nord',sub:'Mit Vollgas zum nächsten Notfall',th:'herbst',time:45,
  tip:'Lenken mit links/rechts oder mit dem Finger ziehen. Kollegen überholen, Hindernissen ausweichen!'},
 {mode:'snake',name:'Kläranlage Much',sub:'Der Spülschlauch',th:'abend',time:75,goal:12,
  tip:'Steuere den Schlauch zu den Lecks (Pfeile, Wischen oder Knöpfe). Nicht gegen Wand oder Schlauch fahren!'},
 {mode:'shoot',name:'Kläranlage Lindlar',sub:'Die Schlamm-Invasion',th:'nacht',time:70,
  tip:'Bewegen mit links/rechts oder Finger ziehen. Dirks Hochdruckreiniger spritzt von allein. Halte die Schlammmonster auf!'},
 {mode:'match',name:'Kläranlage Wiehl',sub:'Drei gewinnt im Schnee',th:'schnee',time:80,goal:15,
  tip:'Tausche zwei benachbarte Ersatzteile (antippen oder wischen). Drei gleiche in einer Reihe reparieren eine Pumpe. Fünf in einer Reihe: Superkombi!'},
 {mode:'blocks',name:'Kläranlage Rösrath',sub:'Dirks Lager aufräumen',th:'regen',time:150,goal:6,
  tip:'Dirk wirft nichts weg! Staple die Kisten zu vollen Reihen, dann sortiert er sie ins Regal. Links/rechts schieben, „Drehen“ (Pfeil hoch), runter schneller, „Abstellen“ (Leertaste) setzt die Kiste ab.'},
 {mode:'cross',name:'Kläranlage Donrath',sub:'Lohmar · Quer übers Gelände',th:'nacht',time:80,goal:3,
  tip:'Tippe in die Richtung, in die Dirk hüpfen soll (oder Pfeiltasten). Über die Straße, dann auf Schwimmern übers Becken!'},
 {mode:'plat',name:'Kläranlage Ehreshoven',sub:'Engelskirchen · das große Finale',th:'sturm',time:110,
  tip:'Links/rechts laufen, springen mit Sprung-Knopf (Leertaste). Auf Ratten springen, Schlammgruben meiden, ganz rechts wartet die Hauptpumpe!'}
].map(L=>({drain:4,seals:10,reloadT:.7,rat:1,...L,th:TH[L.th]}));
