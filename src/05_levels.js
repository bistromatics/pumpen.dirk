/* ---------- Level ---------- */
const MODES={};
const DIRKX=58;
const LEVELS=[
 {mode:'pump',name:'Kläranlage Büchel',sub:'Montag, 7 Uhr, Dirks letzte Woche vor dem Ruhestand. Ausgerechnet jetzt fallen in Büchel die Pumpen reihenweise aus.',done:'Kaum laufen die Pumpen wieder, klingelt das Handy: Die Ersatzteil-Truhen sind übers ganze Bergische verstreut!',short:'Pumpen-Schießbude',th:'tag',pumps:4,time:40,iv:[1.6,2.6],max:3,leak:4.2,w:{leck:.8,motor:.2},
  tip:'Tippe auf Pumpen mit rotem Warnlicht. Werkzeugkasten oder Leertaste füllt Dichtungen nach.',
  sc:{basins:[R(250,265,140,28),R(650,262,120,25)],bld:[['haus',430]],trees:[40,95,800,850,905],hill:[16,1]}},
 {mode:'maze',name:'Kläranlage Holpe',sub:'Die Ersatzteil-Truhen liegen bei 13 Kläranlagen im ganzen Bergischen. Dirk sammelt sie ein, bevor die Ratten es tun.',done:'Alle Truhen gesichert. Doch in Hillesheim klemmt der Schieber oben im Turm, und der Schlammbehälter kippt Fässer!',short:'Labyrinth',th:'frueh',time:90,
  tip:'Sammle alle 13 Kläranlagen-Truhen ein. Tippe in die Richtung oder wische (Pfeiltasten gehen auch). Ratten meiden, mit der Spülpistole kannst du sie wegspülen!'},
 {mode:'climb',name:'Kläranlage Hillesheim',sub:'In Hillesheim muss der Schieber ganz oben zu, bevor der wütende Schlammbehälter alles flutet.',done:'Schieber zu! Da kommt schon der nächste Notruf: In Lehmbach leckt das Becken an allen Ecken.',short:'Klettern',th:'hitze',time:75,
  tip:'Laufen mit links/rechts, Leitern mit hoch/runter, springen mit dem Sprung-Knopf (Leertaste). Oben den Schieber zudrehen!'},
 {mode:'kart',name:'Kläranlage Brenzingen',sub:'Notruf aus Lehmbach! Dirk springt in den Einsatzwagen und rast mit Blaulicht über die Landstraße.',done:'Angekommen! Dirk holt den langen Spülschlauch aus dem Wagen.',short:'Rennfahrt',th:'herbst',time:45,
  tip:'Lenken mit links/rechts oder mit dem Finger ziehen. Kollegen überholen, Hindernissen ausweichen!'},
 {mode:'snake',name:'Kläranlage Lehmbach',sub:'Im Becken von Lehmbach sprudelt es aus jedem Leck. Mit dem Spülschlauch dichtet Dirk eins nach dem anderen ab.',done:'Alles dicht! Doch in der Nacht steigt in Overath etwas Unheimliches aus dem Becken …',short:'Schlauch-Schlange',th:'abend',time:75,goal:12,
  tip:'Steuere den Schlauch zu den Lecks (Pfeile, Wischen oder Knöpfe). Nicht gegen Wand oder Schlauch fahren!'},
 {mode:'shoot',name:'Kläranlage Overath',sub:'Nachts in Overath: Schlammmonster kriechen aus dem Becken. Nur Dirks Hochdruckreiniger kann sie aufhalten.',done:'Die Monster sind weggespült, aber dabei ist in Bruch einiges zu Bruch gegangen.',short:'Schlamm-Invasion',th:'nacht',time:70,
  tip:'Bewegen mit links/rechts oder Finger ziehen. Dirks Hochdruckreiniger spritzt von allein. Halte die Schlammmonster auf!'},
 {mode:'match',name:'Kläranlage Bruch',sub:'In Bruch liegt alles in Einzelteilen. Dirk sortiert die Ersatzteile und baut die Pumpen wieder zusammen.',done:'Alles läuft wieder, doch übrig sind Kisten voller Teile. Wegwerfen? Niemals!',short:'Drei gewinnt',th:'schnee',time:80,goal:15,
  tip:'Tausche zwei benachbarte Ersatzteile (antippen oder wischen). Drei gleiche in einer Reihe reparieren eine Pumpe. Fünf in einer Reihe: Superkombi!'},
 {mode:'blocks',name:'Kläranlage Schönenthal',sub:'Dirk wirft nichts weg! Jede Kiste kommt ordentlich ins Lager nach Schönenthal, man kann ja alles noch gebrauchen.',done:'Das Lager ist picobello. Nur die Pumpen in Ufersmühle stehen still, und die sind auf der anderen Seite von Straße und Becken.',short:'Lager aufräumen',th:'regen',time:150,goal:6,
  tip:'Dirk wirft nichts weg! Staple die Kisten zu vollen Reihen, dann sortiert er sie ins Regal. Links/rechts schieben, „Drehen“ (Pfeil hoch), runter schneller, „Abstellen“ (Leertaste) setzt die Kiste ab.'},
 {mode:'cross',name:'Kläranlage Ufersmühle',sub:'Die kaputten Pumpen in Ufersmühle stehen am anderen Ufer. Dirk muss über die Straße und übers Becken.',done:'Geschafft! Morgen ist Dirks letzter Arbeitstag. Und ausgerechnet dann zieht ein Gewitter über Krummenohl auf …',short:'Übers Ufer',th:'nacht',time:80,goal:3,
  tip:'Tippe in die Richtung, in die Dirk hüpfen soll (oder Pfeiltasten). Über die Straße, dann auf Schwimmern übers Becken!'},
 {mode:'plat',name:'Kläranlage Krummenohl',sub:'Letzter Arbeitstag auf Dirks eigener Anlage, mitten im Gewitter. Läuft die Hauptpumpe, ist Feierabend für immer.',done:'',short:'Jump-and-Run-Finale',th:'sturm',time:110,
  tip:'Heimspiel in Krummenohl! Links/rechts laufen, springen mit Sprung-Knopf (Leertaste). Auf Ratten springen, Schlammgruben meiden, ganz rechts wartet die Hauptpumpe!'}
].map(L=>({drain:4,seals:10,reloadT:.7,rat:1,...L,th:TH[L.th]}));
