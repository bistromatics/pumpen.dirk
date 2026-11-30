/* ---------- Level ---------- */
const MODES={};
const DIRKX=58;
const LEVELS=[
 {mode:'pump',name:'Kläranlage Büchel',sub:'Büchel wie Büchse: die Pumpen-Schießbude',th:'tag',pumps:4,time:40,iv:[1.6,2.6],max:3,leak:4.2,w:{leck:.8,motor:.2},
  tip:'Tippe auf Pumpen mit rotem Warnlicht. Werkzeugkasten oder Leertaste füllt Dichtungen nach.',
  sc:{basins:[R(250,265,140,28),R(650,262,120,25)],bld:[['haus',430]],trees:[40,95,800,850,905],hill:[16,1]}},
 {mode:'maze',name:'Kläranlage Holpe',sub:'Holprige Wege: das Labyrinth durchs Bergische',th:'frueh',time:90,
  tip:'Sammle alle 13 Kläranlagen-Truhen ein. Tippe in die Richtung oder wische (Pfeiltasten gehen auch). Ratten meiden, mit der Spülpistole kannst du sie wegspülen!'},
 {mode:'climb',name:'Kläranlage Hillesheim',sub:'Hill wie Hügel: hoch zum Schieber',th:'hitze',time:75,
  tip:'Laufen mit links/rechts, Leitern mit hoch/runter, springen mit dem Sprung-Knopf (Leertaste). Oben den Schieber zudrehen!'},
 {mode:'kart',name:'Kläranlage Brenzingen',sub:'Brenzlig! Mit Vollgas zum nächsten Notfall',th:'herbst',time:45,
  tip:'Lenken mit links/rechts oder mit dem Finger ziehen. Kollegen überholen, Hindernissen ausweichen!'},
 {mode:'snake',name:'Kläranlage Lehmbach',sub:'Der Spülschlauch schlängelt sich wie ein Bach',th:'abend',time:75,goal:12,
  tip:'Steuere den Schlauch zu den Lecks (Pfeile, Wischen oder Knöpfe). Nicht gegen Wand oder Schlauch fahren!'},
 {mode:'shoot',name:'Kläranlage Overath',sub:'Von oben: die Schlamm-Invasion',th:'nacht',time:70,
  tip:'Bewegen mit links/rechts oder Finger ziehen. Dirks Hochdruckreiniger spritzt von allein. Halte die Schlammmonster auf!'},
 {mode:'match',name:'Kläranlage Bruch',sub:'Bruch? Drei gewinnt mit Ersatzteilen',th:'schnee',time:80,goal:15,
  tip:'Tausche zwei benachbarte Ersatzteile (antippen oder wischen). Drei gleiche in einer Reihe reparieren eine Pumpe. Fünf in einer Reihe: Superkombi!'},
 {mode:'blocks',name:'Kläranlage Schönenthal',sub:'Schön ordentlich: Dirks Lager aufräumen',th:'regen',time:150,goal:6,
  tip:'Dirk wirft nichts weg! Staple die Kisten zu vollen Reihen, dann sortiert er sie ins Regal. Links/rechts schieben, „Drehen“ (Pfeil hoch), runter schneller, „Abstellen“ (Leertaste) setzt die Kiste ab.'},
 {mode:'cross',name:'Kläranlage Ufersmühle',sub:'Ab ans andere Ufer!',th:'nacht',time:80,goal:3,
  tip:'Tippe in die Richtung, in die Dirk hüpfen soll (oder Pfeiltasten). Über die Straße, dann auf Schwimmern übers Becken!'},
 {mode:'plat',name:'Kläranlage Krummenohl',sub:'Dirks eigene Anlage: das große Finale',th:'sturm',time:110,
  tip:'Heimspiel in Krummenohl! Links/rechts laufen, springen mit Sprung-Knopf (Leertaste). Auf Ratten springen, Schlammgruben meiden, ganz rechts wartet die Hauptpumpe!'}
].map(L=>({drain:4,seals:10,reloadT:.7,rat:1,...L,th:TH[L.th]}));
