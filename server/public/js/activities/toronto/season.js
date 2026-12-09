import { P as pe, r as v, j as e, f as Bn, i as He, F as hn, c as ue, p as mn, m as Ae, s as Dn, a as qe, A as Pn, b as On, d as En } from "./campfire-BOKAYPht.js";
const Je = { peak: 3, season: 2, storage: 1, off: 0 };
function fn(n, s) {
  var t, a;
  return (t = n.peak) != null && t.includes(s) ? "peak" : n.months.includes(s) ? "season" : (a = n.storage) != null && a.includes(s) ? "storage" : "off";
}
function we(n, s) {
  let t = { status: "off", source: n.sources[0] };
  for (const a of n.sources) {
    const r = fn(a, s);
    Je[r] > Je[t.status] && (t = { status: r, source: a });
  }
  return n.origin === "yearround" && t.status === "off" && (t.status = "season"), t;
}
function Gn(n, s) {
  for (let t = 1; t < 12; t++) {
    const a = we(n, (s + t) % 12).status;
    if (a === "peak" || a === "season") return t;
  }
  return null;
}
function $e(n) {
  return n === 11 || n <= 1 ? "winter" : n <= 4 ? "spring" : n <= 7 ? "summer" : "autumn";
}
function Qe(n) {
  const s = new Set(n);
  if (s.size === 12) return [[0, 12]];
  const t = [];
  for (const a of s) {
    if (s.has((a + 11) % 12)) continue;
    let r = 1;
    for (; s.has((a + r) % 12); ) r++;
    t.push([a, r]);
  }
  return t;
}
const j = (n) => [{ region: "Ontario", note: n }], De = (n) => [{ region: "Ontario (Leamington)", note: n }], Rn = {
  maple: {
    name: "Ahornsirup",
    blurb: "Die allererste Ernte des Jahres in Ontario, gezapft, solange die Nächte noch frieren.",
    pick: "Golden/Delicate zum Beträufeln, Amber für alles, Dark/Robust zum Backen.",
    keep: "Nach dem Öffnen kühl lagern. Ungeöffnet jahrelang haltbar.",
    sources: j("Zuckerbusch-Saison: frischer Sirup und Ahornfeste nördlich der Stadt.")
  },
  ramps: {
    name: "Wilder Lauch (Ramps)",
    blurb: "Würziges, knoblauchiges Frühlingsgrün. Kaum da, schon wieder vorbei.",
    pick: "Frische Blätter, feste weiße Zwiebelchen, nichts Schleimiges.",
    keep: "In ein feuchtes Tuch gewickelt in den Kühlschrank. Innerhalb von 3 Tagen verbrauchen.",
    sources: j("In den Wäldern Ontarios gesammelt, nur wenige Wochen lang.")
  },
  rhubarb: {
    name: "Rhabarber",
    blurb: "Säuerliche rosa Stangen: Die Kuchensaison beginnt.",
    pick: "Knackige, glänzende Stangen. Röter ist hübscher, aber nicht unbedingt süßer.",
    keep: "Eingewickelt bis zu einer Woche im Kühlschrank. Klein geschnitten lässt er sich perfekt einfrieren.",
    sources: j("Getriebener Rhabarber kommt früher, ab März.")
  },
  fiddleheads: {
    name: "Farnspitzen (Fiddleheads)",
    blurb: "Fest eingerollte Farntriebe, grasig im Geschmack, ein wenig wie Spargel.",
    pick: "Fest eingerollte, leuchtend grüne Spiralen mit etwas brauner, papierartiger Hülle.",
    keep: "Laut Health Canada 15 Minuten kochen oder 10–12 Minuten dämpfen und das Kochwasser wegschütten. Niemals roh essen.",
    sources: j("Triebe des Straußenfarns, etwa drei Wochen lang gesammelt.")
  },
  asparagus: {
    name: "Spargel",
    blurb: "Das Aushängeschild des Frühlings in Ontario. Lokaler Spargel ist süßer und knackiger als Importware.",
    pick: "Geschlossene Spitzen, feuchte Schnittenden, Stangen, die sauber brechen.",
    keep: "Aufrecht in ein Glas mit etwas Wasser in den Kühlschrank stellen.",
    sources: j("Spargel aus Ontario wird etwa 6–8 Wochen lang täglich geerntet.")
  },
  strawberries: {
    name: "Erdbeeren",
    blurb: "Klein, durch und durch rot und kein Vergleich zu den Winterschalen.",
    pick: "Tiefrot bis zum Kelch, duftend, keine weißen Spitzen.",
    keep: "Erst kurz vor dem Essen waschen. Innerhalb von 2 Tagen essen.",
    sources: j("Einmaltragende Sorten haben im Juni Hochsaison. Immertragende Sorten liefern bis in den Oktober.")
  },
  peas: {
    name: "Erbsen",
    blurb: "Palerbsen, Zuckererbsen und Zuckerschoten: nur ganz frisch richtig süß.",
    pick: "Glänzende, feste Schoten, die quietschen. Keine gelben.",
    keep: "Ungepalt 2–3 Tage im Kühlschrank. Der Zucker wird schnell zu Stärke."
  },
  lettuce: {
    name: "Salat & Blattgrün",
    blurb: "Freilandsalate, Rucola und Mesclun aus dem Holland Marsh und Umgebung.",
    pick: "Knackige Blätter, keine Bräunung am Strunk.",
    keep: "Waschen, trocken schleudern und mit einem Küchenpapier in einem Beutel lagern."
  },
  cherries: {
    name: "Kirschen",
    blurb: "Ein kurzes Fenster im Juli und August. Sauerkirschen sind ein Geheimtipp aus Ontario.",
    pick: "Glänzend, fest, mit grünen Stielen.",
    keep: "Ungewaschen bis zu 5 Tage im Kühlschrank. Überschuss entsteinen und einfrieren.",
    sources: j("Süß- und Sauerkirschen aus Niagara. Sauerkirschen sind die Kuchenkirschen.")
  },
  raspberries: {
    name: "Himbeeren",
    blurb: "Zart und flüchtig. Die lokalen schmecken wirklich nach Himbeere.",
    pick: "Trocken, prall, keine Saftflecken am Schalenboden.",
    keep: "In einer Lage auf einem Tuch, am selben oder nächsten Tag essen.",
    sources: j("Sommerernte im Juli, Herbsthimbeeren bis in den Oktober.")
  },
  blueberries: {
    name: "Heidelbeeren",
    blurb: "Wilde Heidelbeeren aus Ontario sind winzig und intensiv. Ideal zum Backen.",
    pick: "Silbrig bereift, fest, keine rot-grünen dabei.",
    keep: "Ungewaschen etwa eine Woche im Kühlschrank. Flach auf einem Blech einfrieren.",
    sources: j("Kulturheidelbeeren und winzige wilde Heidelbeeren aus dem Norden.")
  },
  corn: {
    name: "Zuckermais",
    blurb: "Zweifarbiger „Peaches and Cream“-Mais ist der Geschmack des Augusts in Ontario.",
    pick: "Grüne, eng anliegende Hüllblätter, braune klebrige Fäden, pralle Körner an der Spitze.",
    keep: "Am selben Tag essen. Die Süße verfliegt innerhalb von Stunden."
  },
  zucchini: {
    name: "Zucchini",
    blurb: "Den ganzen Sommer reichlich und günstig. Blüten gibt es auf Bauernmärkten.",
    pick: "Klein bis mittelgroß, glänzend und schwer.",
    keep: "Im Gemüsefach bis zu einer Woche."
  },
  tomatoes: {
    name: "Freilandtomaten",
    blurb: "Für die Freilandtomaten im Spätsommer lohnt sich das Warten. Für Soße zweite Wahl im Scheffel kaufen.",
    pick: "Schwer, duftend am Stielansatz, leicht nachgebend.",
    keep: "Nie in den Kühlschrank. Auf der Arbeitsfläche lagern, Stielansatz nach unten.",
    sources: j("Freiland- und alte Sorten. Roma-Tomaten im September: Zeit zum Soße-Einkochen.")
  },
  peaches: {
    name: "Pfirsiche",
    blurb: "Pfirsiche aus Niagara im August sind ein erstklassiger Grund, hier zu leben.",
    pick: "Goldene Grundfarbe, duftend, an der Schulter leicht nachgebend.",
    keep: "Bei Zimmertemperatur nachreifen lassen, dann ein bis zwei Tage in den Kühlschrank.",
    sources: j("Pfirsiche aus Niagara. Zuerst Redhaven, dann steinlösende Sorten.")
  },
  plums: {
    name: "Pflaumen",
    blurb: "Blaue Zwetschgen ergeben die besten Kuchen im Spätsommer.",
    pick: "Bereift, leicht nachgebend, schwer für ihre Größe.",
    keep: "Bei Zimmertemperatur nachreifen, im Kühlschrank halten.",
    sources: j("Darunter italienische Zwetschgen, ideal zum Backen.")
  },
  pears: {
    name: "Birnen",
    blurb: "Bartlett im Spätsommer, berostete Bosc bis in den Herbst.",
    pick: "Am Hals prüfen: reif, wenn er auf Druck nachgibt.",
    keep: "Bei Zimmertemperatur nachreifen. Birnen reifen von innen nach außen.",
    sources: j("Zuerst Bartlett (Williams Christ), dann Bosc.")
  },
  apples: {
    name: "Äpfel",
    blurb: "Im Herbst frisch gepflückte Äpfel aus Ontario, den ganzen Winter gute Lageräpfel.",
    pick: "Fest, keine weichen Stellen. Jede Woche eine neue Sorte probieren.",
    keep: "Im Kühlschrank wochenlang knackig. Getrennt von anderem Obst und Gemüse lagern.",
    sources: j("Honeycrisp, McIntosh, Ambrosia und Northern Spy für Kuchen.")
  },
  grapes: {
    name: "Concord-Trauben",
    blurb: "Lose Haut, parfümiert, schmeckt wie Traubengelee schmecken sollte. Nur wenige Wochen lang.",
    pick: "Duftend, prall, noch an der Rispe.",
    keep: "Ungewaschen etwa eine Woche im Kühlschrank.",
    sources: j("Concord- und Coronation-Trauben aus Niagara reifen ab September; andere Trauben aus Ontario gibt es schon ab August.")
  },
  garlic: {
    name: "Knoblauch",
    blurb: "Hardneck-Knoblauch aus Ontario ist scharf und großzehig. Im Juni kommen zuerst die Blütenstängel.",
    pick: "Feste, schwere Knollen ohne Austrieb.",
    keep: "Kühl, trocken und dunkel. Nicht im Kühlschrank.",
    sources: j("Blütenstängel im Juni, frische Knollen ab Juli.")
  },
  broccoli: {
    name: "Brokkoli",
    blurb: "Lokale Köpfe sind fester und süßer, besonders nach kühlen Nächten.",
    pick: "Geschlossene dunkle Röschen, nichts Gelbes.",
    keep: "Locker eingewickelt 3–5 Tage im Kühlschrank."
  },
  cauliflower: {
    name: "Blumenkohl",
    blurb: "Herbstblumenkohl ist günstig und süß. Auf Märkten gibt es auch farbige Sorten.",
    pick: "Schwer, fest, cremeweiße Röschen mit frischen Blättern.",
    keep: "Strunk nach unten, etwa eine Woche im Kühlschrank.",
    sources: j("Auf Märkten nach violettem und orangem Blumenkohl und Romanesco suchen.")
  },
  kale: {
    name: "Grünkohl",
    blurb: "Frost macht Grünkohl süß, der beste kommt also im Spätherbst.",
    pick: "Knackige Blätter, klein bis mittelgroß.",
    keep: "In einem Beutel etwa eine Woche im Kühlschrank.",
    sources: j("Nach dem ersten Frost süßer.")
  },
  carrots: {
    name: "Karotten",
    blurb: "Im Sommer Bundkarotten mit Grün, den ganzen Winter süße Lagerkarotten.",
    pick: "Fest, glatt, frisches Grün, falls noch dran.",
    keep: "Grün abdrehen, im Beutel in den Kühlschrank. Hält wochenlang.",
    sources: j("Karotten aus dem Holland Marsh werden bis ins Frühjahr eingelagert.")
  },
  beets: {
    name: "Rote Bete",
    blurb: "Rot, golden und Chioggia. Das Grün ist ein zweites Gemüse gratis.",
    pick: "Fest, glatt, klein bis mittelgroß, frisches Grün.",
    keep: "Grün abschneiden und getrennt lagern. Die Knollen halten wochenlang."
  },
  potatoes: {
    name: "Kartoffeln",
    blurb: "Im Juli kleine dünnschalige Frühkartoffeln, den Rest des Jahres Lagerkartoffeln im Sack.",
    pick: "Fest, keine grünen Stellen oder Keime.",
    keep: "Kühl, dunkel, luftig. Getrennt von Zwiebeln.",
    sources: j("Winzige Frühkartoffeln im Juli. Haupternte im Herbst.")
  },
  onions: {
    name: "Zwiebeln",
    blurb: "Im Spätsommer frische süße Zwiebeln, den Großteil des Jahres getrocknete Lagerzwiebeln.",
    pick: "Trockene, papierartige Schale, fester Hals.",
    keep: "Kühl, dunkel, luftig. Getrennt von Kartoffeln.",
    sources: j("Zwiebeln aus dem Holland Marsh werden getrocknet und fast das ganze Jahr gelagert.")
  },
  leeks: {
    name: "Lauch",
    blurb: "Grundzutat der Suppensaison, am besten, sobald die Nächte kalt werden.",
    pick: "Langer weißer Schaft, frisches dunkles Grün.",
    keep: "Ungewaschen 1–2 Wochen im Kühlschrank. Zwischen den Schichten versteckt sich Erde."
  },
  sweetpotato: {
    name: "Süßkartoffeln",
    blurb: "Ja, in Ontario wachsen Süßkartoffeln, und sie halten den ganzen Winter.",
    pick: "Fest, glatt, keine weichen Enden.",
    keep: "Bei Zimmertemperatur im Dunkeln. Nie in den Kühlschrank.",
    sources: j("Angebaut im Norfolk County und für den Winter nachgereift.")
  },
  pumpkin: {
    name: "Kürbisse",
    blurb: "Schnitzkürbisse für Oktober, kleine Kuchenkürbisse zum Essen.",
    pick: "Schwer, harte Schale, trockener intakter Stiel.",
    keep: "Ganz, kühl und trocken monatelang haltbar.",
    sources: j("Zum Kochen die kleinen Zucker- oder Kuchenkürbisse nehmen.")
  },
  squash: {
    name: "Winterkürbis",
    blurb: "Butternut, Delicata und Kabocha. Günstig, süß und monatelang haltbar.",
    pick: "Matte Schale, schwer, keine weichen Stellen.",
    keep: "1–3 Monate bei Zimmertemperatur.",
    sources: j("Butternut, Eichel-, Delicata-, Kabocha- und Spaghettikürbis.")
  },
  brussels: {
    name: "Rosenkohl",
    blurb: "Im Spätherbst am Stängel kaufen. So bleibt er frischer und sieht toll aus.",
    pick: "Kleine, feste, leuchtend grüne Röschen.",
    keep: "Ungewaschen bis zu einer Woche im Kühlschrank, am Stängel länger.",
    sources: j("Im Herbst oft am Stängel verkauft. Nach Frost süßer.")
  },
  cranberries: {
    name: "Cranberrys",
    blurb: "Cranberrys aus Muskoka kommen zu Thanksgiving. Ein paar Beutel für den Winter einfrieren.",
    pick: "Leuchtende, harte Beeren, die springen.",
    keep: "Einen Monat im Kühlschrank, ein Jahr im Gefrierfach.",
    sources: j("In den Mooren von Muskoka geerntet, mit dem Höhepunkt um Thanksgiving.")
  },
  cabbage: {
    name: "Kohl",
    blurb: "Der Herbst ist Kimchi- und Sauerkrautzeit. Chinakohl und Weißkohl sind jetzt am günstigsten.",
    pick: "Schwer für seine Größe, feste Blätter.",
    keep: "Wochenlang im Kühlschrank. Äußere Blätter nach Bedarf abziehen.",
    sources: j("Weiß-, Rot-, Wirsing- und Chinakohl für die Kimchi-Saison.")
  },
  parsnips: {
    name: "Pastinaken",
    blurb: "Frost verwandelt Stärke in Zucker. Mit Honig rösten.",
    pick: "Mittelgroß, fest, keine holzigen Riesen.",
    keep: "Im Beutel wochenlang im Kühlschrank.",
    sources: j("Überwinterte, im April gegrabene Pastinaken sind die süßesten.")
  },
  mushrooms: {
    name: "Pilze",
    blurb: "Jeden Monat lokal gezüchtet. Auch nach Kräuterseitlingen und Shiitake Ausschau halten.",
    pick: "Trocken und fest, bei Champignons geschlossene Hüte.",
    keep: "In einer Papiertüte im Kühlschrank, nie in Plastik.",
    sources: j("Pilzfarmen in Ontario produzieren ganzjährig. Wilde Pfifferlinge und Morcheln gibt es saisonal.")
  },
  cucumbers: {
    name: "Gewächshausgurken",
    blurb: "Leamington hat die größte Ansammlung von Gewächshäusern in Nordamerika.",
    pick: "Von Ende zu Ende fest, keine weichen Spitzen.",
    keep: "Eingewickelt im wärmsten Teil des Kühlschranks.",
    sources: De("Gewächshäuser in Leamington. Am besten von Frühling bis Herbst.")
  },
  peppers: {
    name: "Gewächshauspaprika",
    blurb: "Süße Paprika aus Leamington. Im Spätsommer kommen Freilandpaprika zum Rösten dazu.",
    pick: "Glänzend, schwer, straffe Haut.",
    keep: "Etwa eine Woche im Gemüsefach.",
    sources: De("Von Juli bis Oktober kommen Freilandpaprika dazu.")
  },
  vinetomatoes: {
    name: "Rispentomaten",
    blurb: "Die verlässliche Wintertomate. Ganz ordentlich, aber von Juli bis Oktober gewinnen die Freilandtomaten.",
    pick: "Duftende Rispen, tiefe Farbe.",
    keep: "Auf der Arbeitsfläche, nie im Kühlschrank.",
    sources: De()
  },
  figs: {
    name: "Frische Feigen",
    blurb: "Mediterrane Spätsommerfeigen kommen steigenweise nach Toronto. Brasilien und Peru liefern dünnere Winterfeigen.",
    pick: "Weich, schwer, hängender Hals. Etwas aufgeplatzte Haut ist in Ordnung.",
    keep: "In einer Lage im Kühlschrank, innerhalb von 2 Tagen essen.",
    sources: [
      { region: "Italien (Apulien, Kalabrien)", note: "Schwarze Feigen vom Mission-Typ und grüne Dottato." },
      { region: "Türkei", note: "Schwarze Bursa-Feigen." }
    ]
  },
  persimmons: {
    name: "Kakis",
    blurb: "Feste Fuyu isst man wie Äpfel, Hachiya erst, wenn sie geleeweich ist.",
    pick: "Fuyu: fest und tieforange. Hachiya: warten, bis sie sich wie ein Wasserballon anfühlt.",
    keep: "Bis zur Reife bei Zimmertemperatur, dann in den Kühlschrank.",
    sources: [{ region: "Spanien (Persimon)" }, { region: "Italien (Kaki)" }, { region: "Korea" }]
  },
  pomegranates: {
    name: "Granatäpfel",
    blurb: "Vom Herbst bis Neujahr. Schwere Früchte haben saftige Kerne.",
    pick: "Schwer, leicht kantig, straffe Schale.",
    keep: "Wochenlang im Kühlschrank. Die Kerne lassen sich gut einfrieren.",
    sources: [{ region: "Kalifornien" }, { region: "Türkei" }]
  },
  chestnuts: {
    name: "Maronen",
    blurb: "Röstsaison. Ein Kreuz einritzen und heiß rösten.",
    pick: "Glänzend, schwer, kein Klappern, keine Löcher.",
    keep: "In einer Papiertüte im Kühlschrank. Sie trocknen schnell aus.",
    sources: [{ region: "Italien / Portugal", note: "Nach italienischen Marroni suchen." }]
  },
  asianpears: {
    name: "Nashi-Birnen",
    blurb: "Riesige, knackige und saftige koreanische Birnen, im Herbst oft in Geschenkboxen.",
    pick: "Schwer, duftend, makellose Schale.",
    keep: "Wochenlang im Kühlschrank.",
    sources: [{ region: "Korea", note: "Große koreanische Singo-Birnen rund um Chuseok." }]
  },
  clementines: {
    name: "Clementinen",
    blurb: "Der Klassiker in der Holzkiste zur Weihnachtszeit.",
    pick: "Schwer, glänzend, am besten mit Blättern.",
    keep: "Im Kühlschrank zwei Wochen haltbar.",
    sources: [{ region: "Spanien / Marokko" }]
  },
  pomelo: {
    name: "Pomelo",
    blurb: "Riesige, milde, blumige Zitrusfrucht. Ein Muss zum Mondneujahr.",
    pick: "Schwer, duftend, leicht weiche Schale.",
    keep: "Eine Woche bei Zimmertemperatur, im Kühlschrank länger.",
    sources: [{ region: "China / Taiwan", note: "Hochsaison rund um das Mondneujahr." }]
  },
  radicchio: {
    name: "Radicchio Tardivo",
    blurb: "Bittere, wunderschöne Winterzichorien aus Venetien. Grillen oder schmoren.",
    pick: "Knackig, leuchtend weiße Rippen.",
    keep: "Im Beutel etwa eine Woche im Kühlschrank.",
    sources: [{ region: "Italien (Venetien)", note: "Treviso Tardivo und Castelfranco gibt es nur im Winter." }]
  },
  fennel: {
    name: "Fenchel",
    blurb: "Süßer Anis-Biss für Wintersalate, am besten mit Zitrusfrüchten.",
    pick: "Feste, weiße, schwere Knollen, frisches Grün.",
    keep: "Etwa eine Woche im Kühlschrank.",
    sources: [{ region: "Italien", note: "Fenchel aus Ontario gibt es im Spätsommer." }]
  },
  chileancherries: {
    name: "Chilenische Kirschen",
    blurb: "Große dunkle Kirschen von der Südhalbkugel kommen zu den Feiertagen.",
    pick: "Fest, dunkel, grüne Stiele.",
    keep: "Ungewaschen im Kühlschrank.",
    sources: [{ region: "Chile", note: "Kirschen aus der Gegensaison, vor allem Dezember bis Februar." }]
  },
  kiwi: {
    name: "Kiwis",
    blurb: "Italienische Kiwis füllen die Winterlücke. Gelbe Kiwis sind ein besonderer Genuss.",
    pick: "Leicht nachgebend, keine Falten.",
    keep: "Bei Zimmertemperatur nachreifen, dann in den Kühlschrank.",
    sources: [{ region: "Italien", note: "Italien ist ein großer Kiwi-Produzent. Neuseeland deckt den Sommer ab." }]
  },
  meyer: {
    name: "Meyer-Zitronen",
    blurb: "Dünnschalige, blumige, süßere Zitronen für Curd und zum Einlegen.",
    pick: "Tief eigelbgelb, glatt und duftend.",
    keep: "2 Wochen im Kühlschrank.",
    sources: [{ region: "Kalifornien" }]
  },
  caracara: {
    name: "Cara-Cara-Orangen",
    blurb: "Navelorangen mit rosa Fruchtfleisch, säurearm und beerig süß.",
    pick: "Schwer, fest, leuchtende Schale.",
    keep: "2–3 Wochen im Kühlschrank.",
    sources: [{ region: "Kalifornien" }]
  },
  bloodoranges: {
    name: "Blutorangen",
    blurb: "Winterzitrus mit Himbeernote. Sizilianische Tarocco lohnen die Suche.",
    pick: "Schwer, mit rotem Hauch auf der Schale.",
    keep: "2 Wochen im Kühlschrank.",
    sources: [{ region: "Italien (Sizilien: Tarocco, Moro)", note: "Sizilianische Tarocco sind die Krönung." }, { region: "Kalifornien" }]
  },
  sumo: {
    name: "Sumo-Mandarinen",
    blurb: "Große, leicht zu schälende, sehr süße Mandarine mit knubbeliger Spitze.",
    pick: "Schwer und duftend. Holprige Schale ist normal.",
    keep: "Ein paar Tage bei Zimmertemperatur, im Kühlschrank länger.",
    sources: [{ region: "Kalifornien", note: "Dekopon-Mandarine mit Haarknoten." }]
  },
  artichokes: {
    name: "Artischocken",
    blurb: "Frühlingsartischocken, auch kleine violette italienische Sorten.",
    pick: "Geschlossene, quietschende Blätter, schwer.",
    keep: "Mit Wasser besprenkelt im Beutel im Kühlschrank.",
    sources: [{ region: "Italien", note: "Nach kleinen violetten italienischen Artischocken suchen." }, { region: "Kalifornien" }]
  },
  ataulfo: {
    name: "Ataulfo-Mangos",
    blurb: "Buttrige, faserfreie Honigmangos, im Frühling kartonweise.",
    pick: "Tiefgelb und leicht schrumpelig heißt reif.",
    keep: "Bei Zimmertemperatur nachreifen.",
    sources: [{ region: "Mexiko", note: "Auch als Honig- oder Champagner-Mango verkauft." }]
  },
  alphonso: {
    name: "Alphonso-Mangos",
    blurb: "Die Königin der Mangos, mit safranfarbenem Fruchtfleisch und intensivem Duft. Kurze Saison.",
    pick: "Starker Duft am Stielansatz, leicht nachgebend.",
    keep: "In der Kiste bei Zimmertemperatur nachreifen.",
    sources: [{ region: "Indien", note: "Meist kistenweise in südasiatischen Lebensmittelgeschäften." }]
  },
  fava: {
    name: "Dicke Bohnen",
    blurb: "Frische Favabohnen mit Pecorino sind der klassische römische Frühlingssnack.",
    pick: "Feste, pralle, leuchtende Schoten.",
    keep: "In den Schoten ein paar Tage im Kühlschrank.",
    sources: [{ region: "Italien / Mexiko", note: "Favabohnen aus Ontario gibt es im Juli auf Märkten." }]
  },
  lychee: {
    name: "Litschis",
    blurb: "Blumig, saftig, im Frühsommer am Zweig verkauft.",
    pick: "Rot-rosa Schale, noch an den Stielen, nicht braun.",
    keep: "Im Beutel weniger als eine Woche im Kühlschrank.",
    sources: [{ region: "China / Vietnam / Mexiko" }]
  },
  apricots: {
    name: "Aprikosen",
    blurb: "Aprikosen aus dem Okanagan im Juli sind die besten, die man hier bekommt.",
    pick: "Tieforange, duftend, leicht nachgebend.",
    keep: "Bei Zimmertemperatur nachreifen, dann essen.",
    sources: [{ region: "British Columbia" }, { region: "Kalifornien" }]
  },
  beans: {
    name: "Grüne & gelbe Bohnen",
    blurb: "Den ganzen Sommer Bohnen vom Feld, körbeweise. Wirklich frische knacken.",
    pick: "Leuchtende, feste Hülsen, die sauber brechen, mit kleinen Kernen.",
    keep: "Ungewaschen in einer Tüte im Kühlschrank, bis zu 5 Tage.",
    sources: j("Grüne Bohnen und gelbe Wachsbohnen.")
  },
  radishes: {
    name: "Radieschen",
    blurb: "Scharfe Frühlingsradieschen gehören zu den ersten Feldfrüchten des Jahres.",
    pick: "Feste, glatte Knollen mit frischem Grün.",
    keep: "Grün abschneiden, dann in einer Tüte im Kühlschrank, eine Woche und länger.",
    sources: j()
  },
  spinach: {
    name: "Spinat",
    blurb: "Zarter Spinat aus der Region, am süßesten in den kühlen Frühlingswochen.",
    pick: "Dunkelgrüne, knackige Blätter, nichts Schmieriges in der Tüte.",
    keep: "Mit Küchenpapier in einer Tüte im Kühlschrank. Innerhalb von 4 Tagen verbrauchen.",
    sources: j("Eine Kühlwetterkultur: am besten im Frühling, mit einer zweiten Ernte im Herbst.")
  },
  eggplant: {
    name: "Auberginen",
    blurb: "Auberginen vom Feld im Spätsommer, für Parmigiana, Baba Ghanoush und den Grill.",
    pick: "Glänzend und schwer, federt beim Drücken zurück, mit grünem Kelch.",
    keep: "Kühl auf der Arbeitsfläche oder im Gemüsefach. Innerhalb weniger Tage verbrauchen.",
    sources: j("Auf dem Markt auch nach schlanken asiatischen und kleinen italienischen Sorten schauen.")
  },
  celery: {
    name: "Staudensellerie",
    blurb: "Sellerie aus der Region ist grüner und viel aromatischer als die blasse Winterware.",
    pick: "Geschlossene, knackige Stangen mit frischem Laub.",
    keep: "In Alufolie gewickelt im Kühlschrank. Hält etwa zwei Wochen.",
    sources: j("Vieles davon aus dem Holland Marsh, nördlich der Stadt.")
  },
  watermelon: {
    name: "Wassermelone",
    blurb: "Wassermelonen aus Ontario, reif geerntet, in den heißesten Sommerwochen.",
    pick: "Schwer, mit einem cremegelben Fleck, wo sie auf dem Feld lag.",
    keep: "Ganz auf der Arbeitsfläche. Angeschnitten abgedeckt im Kühlschrank, 3–4 Tage.",
    sources: j()
  },
  cantaloupe: {
    name: "Cantaloupe-Melone",
    blurb: "Melonen aus der Region werden reif geerntet und duften nach Bonbons.",
    pick: "Kräftiger, süßer Duft am Stielende, das eine glatte, saubere Narbe sein sollte.",
    keep: "Auf der Arbeitsfläche, bis sie duftet, dann in den Kühlschrank.",
    sources: j()
  },
  nectarines: {
    name: "Nektarinen",
    blurb: "Glatthäutige Pfirsiche aus Niagara.",
    pick: "Duftend, an den Schultern leicht nachgebend. Rote Farbe heißt nicht reif.",
    keep: "Auf der Arbeitsfläche nachreifen, dann einige Tage im Kühlschrank.",
    sources: j("Aus den Obstgärten in Niagara, neben den Pfirsichen.")
  },
  haskap: {
    name: "Haskap-Beeren (Maibeeren)",
    blurb: "Länglich, blau und herb, irgendwo zwischen Heidelbeere und Himbeere.",
    pick: "Durch und durch dunkel blauviolett. Grünes Fruchtfleisch heißt unreif.",
    keep: "Kühlschrank, innerhalb weniger Tage essen. Lassen sich gut einfrieren.",
    sources: j("Reif etwa zur selben Zeit wie die ersten Erdbeeren.")
  },
  currants: {
    name: "Rote Johannisbeeren",
    blurb: "Leuchtende, säuerliche Rispen für Gelee, Rote Grütze und Summer Pudding.",
    pick: "Glänzend und durchscheinend, noch an den Rispen.",
    keep: "An den Rispen im Kühlschrank, bis zu einer Woche. Mit einer Gabel abstreifen.",
    sources: j()
  },
  gooseberries: {
    name: "Stachelbeeren",
    blurb: "Herbe grüne Stachelbeeren für Crumble und Stachelbeerkuchen. Reife rote isst man frisch.",
    pick: "Fest und grün zum Kochen, weich und rötlich zum Naschen.",
    keep: "Kühlschrank, bis zu einer Woche. Vor dem Verwenden Stiel und Blüte abzupfen.",
    sources: j()
  },
  scapes: {
    name: "Knoblauchtriebe",
    blurb: "Der geschwungene Blütenstängel des Hartknoblauchs: mildes, grünes Knoblaucharoma für Pesto und den Grill.",
    pick: "Zart und geringelt, bevor die Knospe anschwillt.",
    keep: "In einer Tüte im Kühlschrank, 2–3 Wochen.",
    sources: j("Im Juni von den Knoblauchpflanzen abgebrochen, damit die Knollen dicker werden.")
  },
  rutabaga: {
    name: "Steckrüben",
    blurb: "Süßlich-pfeffrige Rübe zum Stampfen mit Karotten und Butter.",
    pick: "Schwer und fest, mit glatter Schale.",
    keep: "Kühl und dunkel oder im Kühlschrank, wochenlang.",
    sources: j("Oft gewachst verkauft und oft als „turnip“ beschriftet.")
  },
  bokchoy: {
    name: "Pak Choi",
    blurb: "Pak Choi und Shanghai-Choy aus Ontario, am besten im kühlen Herbst.",
    pick: "Knackige weiße Stiele und frische Blätter. Kleine Köpfe sind am zartesten.",
    keep: "In einer Tüte im Kühlschrank, knapp eine Woche.",
    sources: j()
  },
  rapini: {
    name: "Cima di Rapa (Rapini)",
    blurb: "Bitterer Stängelkohl: kurz blanchieren, dann mit Knoblauch, Chili und Olivenöl braten.",
    pick: "Kleine, noch geschlossene Knospen, frisch geschnittene Stiele.",
    keep: "In ein feuchtes Tuch gewickelt im Kühlschrank, etwa 3 Tage.",
    sources: j()
  },
  daikon: {
    name: "Daikon-Rettich",
    blurb: "Großer, milder Rettich für Kkakdugi, Pickles und Suppen. Herbst-Daikon ist am knackigsten.",
    pick: "Schwer und fest, mit glänzender Schale.",
    keep: "Eingewickelt im Kühlschrank, 1–2 Wochen.",
    sources: j()
  },
  pawpaw: {
    name: "Indianerbananen (Pawpaw)",
    blurb: "Die größte in Nordamerika heimische Frucht, mit Aromen von Banane, Mango und Pudding. Zu empfindlich für den Versand – also auf Bauernmärkten suchen.",
    pick: "Gibt nach wie ein reifer Pfirsich und duftet fruchtig. Ein paar dunkle Flecken sind in Ordnung.",
    keep: "Reife Früchte halten 2–3 Tage im Kühlschrank. Schale und Kerne nicht essen.",
    sources: [{ region: "Ontario (karolinische Zone)", note: "Ende September bis Mitte Oktober, von einer Handvoll Anbauer im Südwesten Ontarios." }]
  },
  groundcherries: {
    name: "Erdkirschen",
    blurb: "Kleine goldene Beeren in Papierhüllen, mit einem Geschmack nach Ananas und Tomate.",
    pick: "Papierige, hellbraune Hüllen, tiefgoldene Früchte. Grüne, unreife nicht essen.",
    keep: "In ihren Hüllen, kühl und trocken, wochenlang.",
    sources: j("Vom Spätsommer bis zum ersten Frost.")
  },
  morels: {
    name: "Morcheln",
    blurb: "Wabenförmige Wildpilze, die Krönung des Sammelns im Frühling.",
    pick: "Halbiert durchgehend hohl, trocken und elastisch.",
    keep: "In einer Papiertüte im Kühlschrank, 2–3 Tage. Immer durchgaren: Roh machen Morcheln krank.",
    sources: j("Im Frühlingswald gesammelt. Das Angebot ist nie sicher.")
  },
  chanterelles: {
    name: "Pfifferlinge",
    blurb: "Goldene, nach Aprikose duftende Wildpilze aus den Wäldern Ontarios.",
    pick: "Fest und trocken, mit stumpfen Leisten (keinen echten Lamellen), die am Stiel herablaufen.",
    keep: "In einer Papiertüte im Kühlschrank, einige Tage. Abbürsten statt waschen.",
    sources: j("Gesammelt von Mitte Juli bis Anfang August.")
  },
  quince: {
    name: "Quitten",
    blurb: "Steinhart und duftend: pochieren, backen oder zu Quittenbrot kochen. Roh zu hart und herb.",
    pick: "Gelb, mit betörendem Duft. Etwas grauer Flaum ist normal.",
    keep: "Kühler Raum, wochenlang. Sie parfümiert die ganze Küche.",
    sources: [{ region: "Türkei" }]
  },
  pricklypear: {
    name: "Kaktusfeigen",
    blurb: "Sizilianische Fichi d’India: süß, melonenartig und voller knuspriger Kerne.",
    pick: "Kräftige Farbe, leicht nachgebend. Mit Handschuhen anfassen: Die winzigen Stacheln sind überall.",
    keep: "Kühlschrank, einige Tage. Mit Messer und Gabel schälen.",
    sources: [{ region: "Italien (Sizilien)", note: "Die frühen „Agostani“ kommen im August, die begehrten späten „Bastardoni“ folgen im Herbst." }]
  },
  jujube: {
    name: "Jujuben (Chinesische Datteln)",
    blurb: "Frisch knackig wie ein kleiner Apfel, beim Trocknen runzlig und süß wie eine Dattel.",
    pick: "Knackig und halb braun, wenn man sie frisch essen will.",
    keep: "Im Kühlschrank bleiben sie knackig, draußen werden sie runzlig.",
    sources: [{ region: "Kalifornien" }]
  },
  cherimoya: {
    name: "Cherimoya",
    blurb: "Zimtapfel: cremig, mit Noten von Banane, Ananas und Vanille. Gekühlt mit dem Löffel essen.",
    pick: "Gibt nach wie eine reife Avocado. Olivbraun werdende Schale ist in Ordnung.",
    keep: "Auf der Arbeitsfläche nachreifen, dann ein, zwei Tage im Kühlschrank. Die Kerne ausspucken: Sie sind nicht essbar.",
    sources: [{ region: "Spanien (Küste von Granada)" }]
  },
  koreanmelon: {
    name: "Koreanische Melonen (Chamoe)",
    blurb: "Gelbe, weiß gestreifte Melonen, knackig wie eine Gurke, mit honigsüßer Mitte.",
    pick: "Tiefgelb, fest und süß duftend.",
    keep: "Kühlschrank, bis zu einer Woche.",
    sources: [{ region: "Korea", note: "Hier gibt es auch Chamoe aus Kalifornien oder Mexiko." }]
  },
  greenalmonds: {
    name: "Grüne Mandeln",
    blurb: "Pelzige, unreife Mandeln, ganz mit Salz gegessen, oder wegen des geleeweichen Kerns, bevor die Schale hart wird.",
    pick: "Früh in der Saison ist die ganze Frucht zart, später nur noch der Kern.",
    keep: "In einer Tüte im Kühlschrank, etwa eine Woche.",
    sources: [{ region: "Kalifornien / Mittelmeer" }]
  },
  durian: {
    name: "Durian",
    blurb: "Der König der Früchte: puddingartig, süß und berüchtigt für seinen Geruch.",
    pick: "Kräftiger Geruch am Stiel, Nähte, die sich gerade öffnen, schwer für ihre Größe.",
    keep: "Nach dem Öffnen innerhalb von ein, zwei Tagen essen. Fest einwickeln.",
    sources: [{ region: "Thailand", note: "Monthong ist die wichtigste Exportsorte. Den Rest des Jahres gibt es tiefgekühlte Durian." }]
  },
  mangosteen: {
    name: "Mangostan",
    blurb: "Die Königin der Früchte: schneeweiße, säuerlich-süße Segmente in einer violetten Schale.",
    pick: "Die Schale gibt beim Drücken leicht nach. Steinharte sind ausgetrocknet.",
    keep: "Auf der Arbeitsfläche, innerhalb weniger Tage essen.",
    sources: [{ region: "Thailand" }]
  },
  rambutan: {
    name: "Rambutan",
    blurb: "Der haarige Cousin der Litschi, mit durchscheinendem, saftigem Fruchtfleisch.",
    pick: "Leuchtend rot mit frischen grünen Härchen. Schwarze, trockene Härchen heißen alt.",
    keep: "In einer Tüte im Kühlschrank, 2–3 Tage.",
    sources: [{ region: "Thailand" }]
  },
  longan: {
    name: "Longans",
    blurb: "„Drachenauge“: kleiner und moschusartiger als die Litschi, am Zweig verkauft.",
    pick: "Hellbraun und fest, noch am Zweig, kein Schimmel an den Stielen.",
    keep: "In einer Tüte im Kühlschrank, knapp eine Woche.",
    sources: [{ region: "Thailand (Norden)" }]
  },
  dates: {
    name: "Frische Barhi-Datteln",
    blurb: "Frische gelbe Datteln: knackig, süß mit leicht herber Note, reifen zu weichem Bernstein.",
    pick: "Ganz gelb und knackig, oder mit ein paar braun werdenden für weichere Süße.",
    keep: "Am Zweig im Kühlschrank, oder draußen weich nachreifen lassen.",
    sources: [{ region: "Kalifornien (Coachella Valley)", note: "Eine Saison von vier bis sechs Wochen, am Zweig verkauft." }]
  }
};
function Zn(n) {
  const s = Rn[n.id];
  return s ? {
    ...n,
    name: s.name,
    blurb: s.blurb,
    pick: s.pick,
    keep: s.keep,
    sources: n.sources.map((t, a) => {
      var r, l, o, i;
      return {
        ...t,
        region: ((l = (r = s.sources) == null ? void 0 : r[a]) == null ? void 0 : l.region) ?? t.region,
        note: ((i = (o = s.sources) == null ? void 0 : o[a]) == null ? void 0 : i.note) ?? t.note
      };
    })
  } : n;
}
const Hn = Object.fromEntries(pe.map((n) => [n.id, Zn(n)])), Qn = {
  de: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
}, _n = {
  de: {
    title: "Saison",
    prevMonth: "Vorheriger Monat",
    nextMonth: "Nächster Monat",
    today: "Heute",
    ontario: "Ontario",
    imported: "Importiert",
    allYear: "Ganzjährig",
    all: "Alle",
    fruit: "Obst",
    veg: "Gemüse",
    toDark: "Zum dunklen Modus wechseln",
    toLight: "Zum hellen Modus wechseln",
    language: "Sprache",
    legend: {
      outer: "Außenring: aus Ontario",
      middle: "Mittelring: importiert",
      inner: "Innenring: ganzjährig",
      glow: "leuchtend: Hochsaison",
      faded: "blass: keine Saison"
    },
    moonPhase: {
      new: "Neumond",
      waxingCrescent: "Zunehmende Sichel",
      firstQuarter: "Erstes Viertel",
      waxingGibbous: "Zunehmender Mond",
      full: "Vollmond",
      waningGibbous: "Abnehmender Mond",
      lastQuarter: "Letztes Viertel",
      waningCrescent: "Abnehmende Sichel"
    },
    tabLosung: "Die Losungen",
    tabQuote: "Zitat",
    losungMissing: (n) => `Die Losungen für ${n} sind noch nicht eingetragen.`,
    ttc: {
      title: "TTC jetzt",
      asOf: (n) => `Stand ${n}`,
      since: (n) => `seit ${n}`,
      allNormal: "Auf deinen Linien läuft alles normal.",
      slow: "Langsamfahrstellen:",
      line: (n) => `Linie ${n}`,
      access: "Außer Betrieb:",
      elevator: "Aufzug",
      escalator: "Rolltreppe",
      elsewhere: "Anderswo in der U-Bahn",
      status: {
        normal: "✓ Dein Weg läuft normal.",
        slow: "Läuft, mit Langsamfahrstellen.",
        delay: "Verspätungen auf deinem Weg.",
        stopped: "Auf deinem Weg ist der Betrieb unterbrochen."
      },
      way: { out: "hin", back: "zurück" },
      slowOnTrip: "Langsamer:",
      more: "Weitere Meldungen",
      trainLabel: (n) => `Ein kleiner Zug fährt Eglinton, Bloor-Yonge und Bay an. ${n}`,
      loading: "TTC-Meldungen werden geladen …",
      unavailable: "Die TTC-Meldungen sind gerade nicht erreichbar.",
      stale: "Diese Meldungen sind älter als fünf Minuten; die TTC antwortet gerade nicht.",
      all: "Alle Meldungen auf ttc.ca ↗"
    },
    fodmap: {
      title: "FODMAP",
      rating: { low: "FODMAP-arm", limited: "In kleinen Mengen arm", high: "FODMAP-reich", untested: "Keine Testdaten" },
      upTo: (n) => `arm bis ${n} g pro Mahlzeit`,
      at: (n) => `${n} g als arm getestet, Obergrenze unbekannt`,
      above: (n) => `darüber: ${n}`,
      types: { fructose: "Fruktose", fructans: "Fruktane", sorbitol: "Sorbit", mannitol: "Mannit", gos: "GOS" },
      untested: "Monash hat dazu kein Ergebnis veröffentlicht.",
      source: "Quelle:",
      perMeal: "Laborwerte der Monash University; Mengen gelten pro Mahlzeit. Die Monash-App hat die vollständigen, aktuellen Daten."
    },
    moonHelp: "Die Sonne kreist hinter dem Rad, so wie sie gerade über Toronto steht: links geht sie auf, rechts unter, unter dem Rad ist Nacht. Der Mond steht vereinfacht immer gegenüber, in seiner echten Phase. Das Wetter dahinter ist das aktuelle Wetter in Toronto.",
    status: { peak: "Hochsaison", season: "Saison", storage: "Aus dem Lager", off: "Keine Saison" },
    statusIn: (n, s) => `${n} im ${s}`,
    clickPin: "Klicken zum Anheften",
    clickUnpin: "Klicken zum Lösen",
    origin: { local: "Aus Ontario", import: "Importiert", yearround: "Ontario, ganzjährig" },
    freshAgain: (n) => `Wieder frisch ab ${n}`,
    season: "Saison",
    peakWord: "Höhepunkt",
    key: { peak: "Hochsaison", season: "Saison", storage: "Lager" },
    picking: "Worauf achten",
    keeping: "Aufbewahrung",
    whereToLook: "Wo kaufen",
    southAsianNote: "Am besten in einem südasiatischen Lebensmittelgeschäft. Davon steht noch keines in der Liste.",
    flyerDeals: "Prospekt-Angebote ↗",
    noStore: "Hier ist noch kein Fachgeschäft eingetragen.",
    yourStores: "Deine Läden",
    moreStores: "Weitere Läden",
    map: "Karte",
    flyer: "Prospekt",
    website: "Webseite",
    seasonSource: {
      foodland: "Monate laut Verfügbarkeitsliste von Foodland Ontario; die Hochsaison ist unsere Einschätzung.",
      local: "Nicht in der Foodland-Ontario-Liste; die Monate sind ein Richtwert.",
      import: "Import-Saisons sind Richtwerte und verschieben sich von Jahr zu Jahr."
    },
    closeDetails: "Details schließen",
    whatToBuy: "Was kaufen",
    intro: "Fahr mit der Maus über einen Pin, um Details zu sehen, oder klick ihn an, damit sie offen bleiben. Ein Klick auf einen Monat im Ring springt dorthin.",
    peakLocal: "Ontario in Hochsaison",
    alsoLocal: "Ebenfalls frisch aus Ontario",
    importsPrime: "Importe auf ihrem Höhepunkt",
    fromStorage: "Aus Ontario, vom Lager",
    arriving: (n) => `Neu ab ${n}`,
    nothing: "Diesen Monat nichts.",
    kicker: "TORONTO · SAISON",
    counts: (n, s) => `${n} lokal · ${s} importiert`,
    wheelLabel: (n) => `Saisonrad für Obst und Gemüse, ${n}`,
    quoteAnother: "Anderes Zitat zeigen",
    quoteNote: {
      noDe: "Keine veröffentlichte deutsche Übersetzung gefunden – daher im Original.",
      noDeEnglish: "Keine veröffentlichte deutsche Übersetzung gefunden – daher in der englischen Übersetzung.",
      noDeLatin: "Keine veröffentlichte deutsche Übersetzung gefunden – Latein mit englischer Übersetzung.",
      noEn: "No published English translation found – shown in the original.",
      noOriginal: "Den deutschen Originalwortlaut konnten wir nicht prüfen – daher in der veröffentlichten englischen Übersetzung."
    },
    nutrition: {
      title: "Nährwerte",
      per100: "pro 100 g, roh",
      micros: "Vitamine & Mineralstoffe (% des Tageswerts)",
      none: "Frisch und roh hat dieses Lebensmittel keinen Eintrag in der USDA-Datenbank.",
      standIn: (n) => `Für diese Sorte gibt es keinen eigenen Eintrag; die Werte gelten für „${n}“.`,
      source: (n, s) => `Quelle: USDA FoodData Central (SR Legacy), Nr. ${s}, „${n}“. Tageswerte nach Health Canada.`,
      stars: "Nährstoff-Stars der Saison",
      starsNote: "Anteil am Tageswert pro 100 g, roh; nur was diesen Monat Saison hat.",
      names: {
        kcal: "Energie",
        carbs: "Kohlenhydrate",
        sugars: "davon Zucker",
        fibre: "Ballaststoffe",
        protein: "Eiweiß",
        fat: "Fett",
        vitC: "Vitamin C",
        vitA: "Vitamin A",
        vitK: "Vitamin K",
        folate: "Folat",
        vitB6: "Vitamin B6",
        potassium: "Kalium",
        iron: "Eisen",
        calcium: "Calcium",
        magnesium: "Magnesium"
      }
    },
    deals: {
      title: "Angebote bei deinen Läden",
      overview: "Diese Woche im Angebot",
      loading: "Prospekte werden geladen …",
      error: "Die Prospektdaten sind gerade nicht erreichbar.",
      none: "Diese Woche in keinem Prospekt deiner Läden.",
      noneThisWeek: "Diese Woche ist nichts davon im Angebot.",
      until: (n) => `bis ${n}`,
      history: "Preisverlauf",
      since: (n, s) => `${n} ${n === 1 ? "Angebot" : "Angebote"} seit ${s}`,
      lowest: (n, s, t) => `Tiefstpreis ${n} (${s}, ${t})`,
      building: "Der Verlauf wächst mit jeder Prospektwoche.",
      unitNote: "Preise ohne Einheit stehen so im Prospekt; ob pro Stück oder pro Pfund, steht dort nicht."
    },
    world: {
      title: "Zeit & Wetter",
      feels: "gefühlt",
      uvMax: "max.",
      aqiHelp: "Luftqualitätsindex (US-Skala), aktuell",
      uvHelp: "UV-Index jetzt und Tageshöchstwert",
      loading: "Wetter wird geladen …",
      unavailable: "Wetter gerade nicht verfügbar."
    },
    news: {
      title: "Bibliothek",
      library: "Bibliothek (TPL)",
      areas: { annex: "Annex", "yonge-eglinton": "Yonge & Eglinton", "north-york": "North York" },
      branches: "Filialen",
      allBranches: "Alle Filialen",
      mapAll: "Karte von Midtown Toronto mit allen Filialen",
      mapOne: (n) => `Karte von Midtown Toronto, gezoomt auf ${n}`,
      topics: { all: "Alles", talks: "Lesungen & Vorträge", books: "Bücher & Schreiben", music: "Musik", culture: "Kultur" },
      loading: "Veranstaltungen werden geladen …",
      unavailable: "Die Veranstaltungen der Bibliothek sind gerade nicht erreichbar.",
      empty: "Nichts gefunden – vielleicht einen Filter lockern?",
      today: "Heute",
      tomorrow: "Morgen",
      full: "war ausgebucht",
      fullAsOf: (n) => `Laut Liste vom ${n} ausgebucht. Inzwischen kann wieder etwas frei sein, und Restplätze gibt es oft vor Ort.`,
      weekly: "regelmäßig",
      more: "Weitere Tage zeigen",
      list: "Liste",
      calendar: "Kalender",
      weekdays: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
      moreThatDay: (n) => `+${n} weitere`,
      nothingThatDay: "An diesem Tag nichts.",
      less: "Weniger zeigen",
      asOf: (n) => `Veranstaltungsliste der Toronto Public Library, Stand ${n}. Einzelheiten und Anmeldung auf der TPL-Seite.`,
      types: {
        "Crafts & Hobbies": "Basteln & Hobbys",
        "Culture, Arts & Entertainment": "Kultur & Unterhaltung",
        "Reading Programs & Storytimes": "Lesen & Vorlesen",
        "Science & Engineering": "Wissenschaft & Technik",
        "Coding & Robotics": "Programmieren & Robotik",
        "Games & Sports": "Spiele & Sport",
        "Personal Development": "Persönliche Entwicklung",
        "Book Clubs & Writers Groups": "Buchclub",
        "Computer Basics & Office Software": "Computerkurs",
        "Civic & Community Engagement": "Gesellschaft & Engagement",
        "Conversation Circles": "Gesprächsrunde",
        "Health & Wellness": "Gesundheit",
        "Personal Finance": "Finanzen",
        "Writing Groups": "Schreibgruppe",
        "Small Business & Entrepreneurship": "Gründen & Kleinunternehmen",
        "Artificial Intelligence": "Künstliche Intelligenz",
        "Author Talks & Lectures": "Lesung & Vortrag",
        "Audio & Visual": "Audio & Video",
        "Nature & the Environment": "Natur & Umwelt",
        "3D Printing": "3D-Druck",
        "Career & Job Search": "Beruf & Jobsuche",
        "Language Learning": "Sprachen lernen",
        Exhibits: "Ausstellung",
        "History & Genealogy": "Geschichte & Ahnenforschung",
        "Digital Safety": "Sicherheit im Netz",
        "Library Visits & Tours": "Führung",
        "Fabrication Studio": "Werkstatt"
      }
    },
    headlines: {
      title: "Toronto heute",
      another: "Andere Schlagzeilen",
      loading: "Schlagzeilen werden geladen …",
      unavailable: "Die Schlagzeilen sind gerade nicht zu bekommen.",
      minutesAgo: (n) => `vor ${n} Min.`,
      hoursAgo: (n) => `vor ${n} Std.`,
      daysAgo: (n) => n === 1 ? "gestern" : `vor ${n} Tagen`
    },
    street: {
      title: "Wetter",
      sub: "Yonge & Eglinton, heute Stunde für Stunde",
      feels: "gefühlt",
      high: "Höchst",
      low: "Tiefst",
      sunrise: "Sonnenaufgang",
      sunset: "Sonnenuntergang",
      loading: "Das Wetter wird geladen …",
      unavailable: "Das Wetter ist gerade nicht zu bekommen.",
      note: "Die Straße zeigt den ganzen Tag, von Mitternacht links bis Mitternacht rechts: Jede Stelle hat das Wetter und das Licht ihrer Stunde. Die Uhr steht bei jetzt; mit der Maus über die Straße fahren zeigt jede Stunde. Vorhersage von Open-Meteo.",
      sky: { clear: "Klar", sunny: "Sonnig", partly: "Teils bewölkt", cloudy: "Bewölkt", fog: "Nebel", drizzle: "Nieselregen", rain: "Regen", heavyRain: "Starker Regen", snow: "Schnee", storm: "Gewitter" },
      uv: "UV",
      aqi: "AQI",
      air: "Luft",
      uvToday: "UV heute bis",
      airNow: "Luft jetzt",
      uvBands: { low: "niedrig", moderate: "mäßig", high: "hoch", veryHigh: "sehr hoch", extreme: "extrem" },
      aqiBands: { good: "gut", moderate: "mäßig", sensitive: "ungesund für Empfindliche", unhealthy: "ungesund", veryUnhealthy: "sehr ungesund", hazardous: "gefährlich" }
    },
    concerts: {
      title: "Konzerte",
      all: "Alle zeigen",
      presenters: "Veranstalter",
      free: "Eintritt frei",
      tickets: "Zeiten & Karten",
      nothing: "An diesem Tag kein Konzert.",
      next: "Als Nächstes",
      note: "Klassische Konzerte in Toronto, Saison 2026/27. Bei Konzertreihen wird der ganze Zeitraum gezeigt; genaue Tage und Uhrzeiten stehen auf der Seite des Veranstalters."
    }
  },
  en: {
    title: "Season",
    prevMonth: "Previous month",
    nextMonth: "Next month",
    today: "Today",
    ontario: "Ontario",
    imported: "Imported",
    allYear: "All year",
    all: "All",
    fruit: "Fruit",
    veg: "Veg",
    toDark: "Switch to dark mode",
    toLight: "Switch to light mode",
    language: "Language",
    legend: {
      outer: "outer ring: Ontario-grown",
      middle: "middle ring: imported",
      inner: "inner ring: all year",
      glow: "glowing: at its peak",
      faded: "faded: out of season"
    },
    moonPhase: {
      new: "New moon",
      waxingCrescent: "Waxing crescent",
      firstQuarter: "First quarter",
      waxingGibbous: "Waxing gibbous",
      full: "Full moon",
      waningGibbous: "Waning gibbous",
      lastQuarter: "Last quarter",
      waningCrescent: "Waning crescent"
    },
    tabLosung: "Die Losungen",
    tabQuote: "Quotes",
    losungMissing: (n) => `The Losungen for ${n} haven’t been added yet.`,
    ttc: {
      title: "TTC now",
      asOf: (n) => `as of ${n}`,
      since: (n) => `since ${n}`,
      allNormal: "All normal on your lines.",
      slow: "Slow zones:",
      line: (n) => `Line ${n}`,
      access: "Out of service:",
      elevator: "elevator",
      escalator: "escalator",
      elsewhere: "Elsewhere on the subway",
      status: {
        normal: "✓ Your trip is running normally.",
        slow: "Running, with slow zones.",
        delay: "Delays on your trip.",
        stopped: "Service is suspended on your trip."
      },
      way: { out: "there", back: "back" },
      slowOnTrip: "Slower:",
      more: "Other alerts",
      trainLabel: (n) => `A little train calling at Eglinton, Bloor-Yonge and Bay. ${n}`,
      loading: "Loading TTC alerts…",
      unavailable: "TTC alerts can’t be reached right now.",
      stale: "These alerts are over five minutes old; the TTC isn’t answering right now.",
      all: "All alerts on ttc.ca ↗"
    },
    fodmap: {
      title: "FODMAP",
      rating: { low: "Low FODMAP", limited: "Low in small serves", high: "High FODMAP", untested: "Not tested" },
      upTo: (n) => `low up to ${n} g per meal`,
      at: (n) => `${n} g tested low; no upper limit published`,
      above: (n) => `above that: ${n}`,
      types: { fructose: "fructose", fructans: "fructans", sorbitol: "sorbitol", mannitol: "mannitol", gos: "GOS" },
      untested: "Monash has not published a result for this.",
      source: "Source:",
      perMeal: "Monash University lab results; amounts are per meal. The Monash app has the full, current data."
    },
    moonHelp: "The sun circles behind the wheel as it stands over Toronto right now: rising on the left, setting on the right, beneath the wheel at night. The moon, simplified, always rides opposite it, in its real phase. The weather behind it is Toronto’s current weather.",
    status: { peak: "Peak now", season: "In season", storage: "From storage", off: "Out of season" },
    statusIn: (n, s) => `${n} in ${s}`,
    clickPin: "Click to pin",
    clickUnpin: "Click to unpin",
    origin: { local: "Ontario-grown", import: "Imported", yearround: "Ontario, all year" },
    freshAgain: (n) => `Fresh again in ${n}`,
    season: "Season",
    peakWord: "peak",
    key: { peak: "peak", season: "in season", storage: "storage" },
    picking: "Picking",
    keeping: "Keeping",
    whereToLook: "Where to look",
    southAsianNote: "Best bet is a South Asian grocer. None are in the starter store list yet.",
    flyerDeals: "Flyer deals ↗",
    noStore: "No specialist store listed here yet.",
    yourStores: "Your stores",
    moreStores: "More stores",
    map: "Map",
    flyer: "Flyer",
    website: "Website",
    seasonSource: {
      foodland: "Months from Foodland Ontario’s availability guide; the peak is our own judgement.",
      local: "Not in Foodland Ontario’s guide; the months are a guide only.",
      import: "Import seasons are approximate and shift from year to year."
    },
    closeDetails: "Close details",
    whatToBuy: "What to buy",
    intro: "Hover a pin on the wheel for details, or click it to keep it open. Click a month on the ring to jump there.",
    peakLocal: "Peak Ontario right now",
    alsoLocal: "Also local and fresh",
    importsPrime: "Imports in their prime",
    fromStorage: "Local, from storage",
    arriving: (n) => `Arriving in ${n}`,
    nothing: "Nothing here this month.",
    kicker: "TORONTO · IN SEASON",
    counts: (n, s) => `${n} local · ${s} imported`,
    wheelLabel: (n) => `Seasonal produce wheel, showing ${n}`,
    quoteAnother: "Show another quote",
    quoteNote: {
      noDe: "No published German translation found – shown in the original.",
      noDeEnglish: "No published German translation found – shown in English.",
      noDeLatin: "No published German translation found – Latin with English translation.",
      noEn: "No published English translation found – shown in the original German.",
      noOriginal: "The German original could not be checked, so the published English translation is shown."
    },
    nutrition: {
      title: "Nutrition",
      per100: "per 100 g, raw",
      micros: "Vitamins & minerals (% Daily Value)",
      none: "The USDA database has no entry for this food fresh and raw.",
      standIn: (n) => `This variety has no entry of its own; the values are for “${n}”.`,
      source: (n, s) => `Source: USDA FoodData Central (SR Legacy) #${s}, “${n}”. Daily Values from Health Canada.`,
      stars: "Nutrient stars of the season",
      starsNote: "Share of the Daily Value per 100 g, raw; only what is in season this month.",
      names: {
        kcal: "Energy",
        carbs: "Carbohydrate",
        sugars: "of which sugars",
        fibre: "Fibre",
        protein: "Protein",
        fat: "Fat",
        vitC: "Vitamin C",
        vitA: "Vitamin A",
        vitK: "Vitamin K",
        folate: "Folate",
        vitB6: "Vitamin B6",
        potassium: "Potassium",
        iron: "Iron",
        calcium: "Calcium",
        magnesium: "Magnesium"
      }
    },
    deals: {
      title: "Deals at your stores",
      overview: "On sale this week",
      loading: "Loading flyers…",
      error: "Flyer data is unavailable right now.",
      none: "Not in any of your stores’ flyers this week.",
      noneThisWeek: "None of it is on sale this week.",
      until: (n) => `until ${n}`,
      history: "Price history",
      since: (n, s) => `${n} ${n === 1 ? "deal" : "deals"} since ${s}`,
      lowest: (n, s, t) => `lowest ${n} (${s}, ${t})`,
      building: "The history grows with every flyer week.",
      unitNote: "A price without a unit is as printed; the flyer does not say whether it is each or per pound."
    },
    world: {
      title: "Time & weather",
      feels: "feels",
      uvMax: "max",
      aqiHelp: "Air quality index (US scale), current",
      uvHelp: "UV index now and today’s peak",
      loading: "Loading weather…",
      unavailable: "Weather unavailable right now."
    },
    news: {
      title: "Library events",
      library: "Library (TPL)",
      areas: { annex: "Annex", "yonge-eglinton": "Yonge & Eglinton", "north-york": "North York" },
      branches: "Branches",
      allBranches: "All branches",
      mapAll: "Map of midtown Toronto showing every branch",
      mapOne: (n) => `Map of midtown Toronto, zoomed to ${n}`,
      topics: { all: "Everything", talks: "Talks & lectures", books: "Books & writing", music: "Music", culture: "Culture" },
      loading: "Loading events…",
      unavailable: "The library’s events can’t be reached right now.",
      empty: "Nothing found. Try loosening a filter?",
      today: "Today",
      tomorrow: "Tomorrow",
      full: "was full",
      fullAsOf: (n) => `Full as of the ${n} list. Spots may have opened since, and leftover seats are often given out at the door.`,
      weekly: "regular",
      more: "Show more days",
      list: "List",
      calendar: "Calendar",
      weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      moreThatDay: (n) => `+${n} more`,
      nothingThatDay: "Nothing that day.",
      less: "Show fewer",
      asOf: (n) => `Toronto Public Library events list as of ${n}. Details and registration on the TPL page.`,
      types: {
        "Book Clubs & Writers Groups": "Book club",
        "Culture, Arts & Entertainment": "Arts & culture"
      }
    },
    headlines: {
      title: "Toronto today",
      another: "Other headlines",
      loading: "Fetching the headlines…",
      unavailable: "The headlines can’t be reached just now.",
      minutesAgo: (n) => `${n} min ago`,
      hoursAgo: (n) => `${n} h ago`,
      daysAgo: (n) => n === 1 ? "yesterday" : `${n} days ago`
    },
    street: {
      title: "Weather",
      sub: "Yonge & Eglinton, today hour by hour",
      feels: "feels like",
      high: "High",
      low: "Low",
      sunrise: "Sunrise",
      sunset: "Sunset",
      loading: "Fetching the weather…",
      unavailable: "The weather can’t be reached just now.",
      note: "The street runs through the whole day, from midnight at the left to midnight at the right, each part of it with the weather and light of its hour. The clock stands at now; point anywhere along the street to see that hour. Forecast from Open-Meteo.",
      sky: { clear: "Clear", sunny: "Sunny", partly: "Partly cloudy", cloudy: "Cloudy", fog: "Fog", drizzle: "Drizzle", rain: "Rain", heavyRain: "Heavy rain", snow: "Snow", storm: "Thunderstorm" },
      uv: "UV",
      aqi: "AQI",
      air: "Air",
      uvToday: "UV today up to",
      airNow: "Air now",
      uvBands: { low: "low", moderate: "moderate", high: "high", veryHigh: "very high", extreme: "extreme" },
      aqiBands: { good: "good", moderate: "moderate", sensitive: "unhealthy for sensitive groups", unhealthy: "unhealthy", veryUnhealthy: "very unhealthy", hazardous: "hazardous" }
    },
    concerts: {
      title: "Concerts",
      all: "Show all",
      presenters: "Presenters",
      free: "Free",
      tickets: "Times & tickets",
      nothing: "No concert that day.",
      next: "Coming up",
      note: "Toronto’s classical concerts, 2026/27 season. A concert with several performances shows across its run of dates; the exact days and times are on the presenter’s page."
    }
  }
};
function gn(n) {
  const s = Qn[n], t = s.map((r) => r.slice(0, 3)), a = _n[n];
  return {
    lang: n,
    t: a,
    months: s,
    mon: t,
    item: (r) => n === "de" ? Hn[r.id] ?? r : r,
    store: (r) => n === "de" ? { ...r, near: r.nearDe ?? r.near, note: r.noteDe ?? r.note } : r,
    range: (r) => Qe(r).map(([l, o]) => o === 12 ? a.allYear : o === 1 ? t[l] : `${t[l]}–${t[(l + o - 1) % 12]}`).join(", ")
  };
}
const pn = v.createContext(gn("de"));
function Vn({ value: n, children: s }) {
  return /* @__PURE__ */ e.jsx(pn.Provider, { value: n, children: s });
}
const te = () => v.useContext(pn);
function oe(n, s) {
  const t = s * Math.PI / 180;
  return [n * Math.sin(t), -n * Math.cos(t)];
}
const Oe = (n) => n * 30 + 15;
function fe(n, s, t, a) {
  const r = a - t > 180 ? 1 : 0, [l, o] = oe(s, t), [i, c] = oe(s, a), [h, m] = oe(n, a), [p, g] = oe(n, t);
  return `M${l},${o} A${s},${s} 0 ${r} 1 ${i},${c} L${h},${m} A${n},${n} 0 ${r} 0 ${p},${g} Z`;
}
function Un(n) {
  let s = 0, t = 0;
  for (const r of n) {
    const l = Oe(r) * Math.PI / 180;
    s += Math.sin(l), t += Math.cos(l);
  }
  return (Math.atan2(s, t) * 180 / Math.PI + 360) % 360;
}
function bn(n) {
  var a;
  const s = n.sources[0], t = (a = s.peak) != null && a.length ? s.peak : s.months;
  return Qe(t).sort((r, l) => l[1] - r[1]).map(([r, l]) => Array.from({ length: l }, (o, i) => (r + i) % 12));
}
function Ye(n, s, t) {
  const a = [], l = n.flatMap(
    (i) => bn(i).map((c, h) => ({ item: i, anchor: Un(c), run: c, main: h === 0 }))
  ).sort((i, c) => i.anchor - c.anchor), o = [0];
  for (let i = 3; i <= 45; i += 3) o.push(i, -i);
  for (const { item: i, anchor: c, run: h, main: m } of l) {
    const p = c;
    let g = !1;
    for (const k of o) {
      for (const f of s) {
        const u = p + k, [y, w] = oe(f, u);
        if (a.every(($) => Math.hypot($.x - y, $.y - w) > $.r + t + 4)) {
          a.push({ item: i, anchor: c, run: h, main: m, x: y, y: w, r: t, angle: u }), g = !0;
          break;
        }
      }
      if (g) break;
    }
    if (!g) {
      const [k, f] = oe(s[0], p);
      a.push({ item: i, anchor: c, run: h, main: m, x: k, y: f, r: t, angle: p });
    }
  }
  return a;
}
function Xe(n) {
  let s = n >>> 0;
  return () => {
    s = s + 1831565813 >>> 0;
    let t = s;
    return t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const kn = "#a8843c", d = { stroke: kn, strokeWidth: 0.9, strokeLinejoin: "round" }, Le = "#6b4423", Ee = "#3f8a3a", re = ({ d: n = "M0,-8 Q0.5,-11 2.5,-13.5" }) => /* @__PURE__ */ e.jsx("path", { d: n, stroke: Le, strokeWidth: 1.6, fill: "none", strokeLinecap: "round" }), ae = ({ c: n, d: s = "M2,-11 Q7,-16 12,-12 Q7,-7.5 2,-11Z" }) => /* @__PURE__ */ e.jsx("path", { d: s, fill: n ?? Ee, ...d }), V = ({ cx: n = -4, cy: s = -4, rx: t = 2.6, ry: a = 1.6, rot: r = -35 }) => /* @__PURE__ */ e.jsx("ellipse", { cx: n, cy: s, rx: t, ry: a, fill: "#fff", opacity: 0.55, transform: `rotate(${r} ${n} ${s})` });
function qn(n, s) {
  const t = s.main, a = s.accent ?? t, r = s.leaf ?? Ee, l = s.dark ?? "#00000055";
  switch (n) {
    case "apple":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,-6 C5,-11 12,-7 11,1 C10,9 5,12 0,10 C-5,12 -11,9 -11,1 C-12,-7 -5,-11 0,-6Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M6,-3 C8,1 7,5 4,8", fill: "none", stroke: a, strokeWidth: 2, strokeLinecap: "round", opacity: 0.75 }),
        /* @__PURE__ */ e.jsx(re, { d: "M0,-6 Q0.5,-10 2.5,-13" }),
        /* @__PURE__ */ e.jsx(ae, { c: r, d: "M2,-10 Q7,-15 11,-11 Q7,-7 2,-10Z" }),
        /* @__PURE__ */ e.jsx(V, { cx: -5, cy: -3 })
      ] });
    case "peach":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("circle", { cy: 1, r: 11, fill: t, ...d }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: 4, cy: 2, rx: 6.5, ry: 8, fill: a, opacity: 0.6 }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-9 Q-5,1 -1,12", fill: "none", stroke: l, strokeWidth: 1, opacity: 0.5 }),
        /* @__PURE__ */ e.jsx(re, { d: "M0,-9 L0.5,-12" }),
        /* @__PURE__ */ e.jsx(ae, { c: r, d: "M0.5,-11 Q6,-16 10,-12 Q5,-8 0.5,-11Z" }),
        /* @__PURE__ */ e.jsx(V, { cx: -5, cy: -3 })
      ] });
    case "plum":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("ellipse", { cy: 1, rx: 10, ry: 11.5, fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M1,-9 Q-4,1 0,12", fill: "none", stroke: "#00000044", strokeWidth: 1 }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: 4, cy: -2, rx: 3.5, ry: 6, fill: a, opacity: 0.45 }),
        /* @__PURE__ */ e.jsx(re, { d: "M1,-10 Q1,-13 3,-14" }),
        /* @__PURE__ */ e.jsx(ae, { c: r, d: "M2,-12 Q7,-16 11,-12 Q6,-9 2,-12Z" })
      ] });
    case "tomato":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("ellipse", { cy: 1.5, rx: 12.5, ry: 10.5, fill: t, ...d }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: 5, cy: 4, rx: 4, ry: 5, fill: a, opacity: 0.5 }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-9 L2,-12 L2.5,-8.5 L6.5,-9 L3,-6.5 L4.5,-4 L0,-6 L-4.5,-4 L-3,-6.5 L-6.5,-9 L-2.5,-8.5 L-2,-12Z", fill: r, ...d }),
        /* @__PURE__ */ e.jsx(V, { cx: -6, cy: -2 })
      ] });
    case "orange":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("circle", { cy: 1.5, r: 11, fill: t, ...d }),
        [[-4, 3], [3, 6], [5, -2], [-1, -3], [-5, 8], [7, 4]].map(([o, i], c) => /* @__PURE__ */ e.jsx("circle", { cx: o, cy: i, r: 0.7, fill: a }, c)),
        /* @__PURE__ */ e.jsx(re, { d: "M0,-9 L0.5,-11" }),
        /* @__PURE__ */ e.jsx(ae, { c: r, d: "M0.5,-10 Q6,-16 11,-12 Q6,-7.5 0.5,-10Z" }),
        /* @__PURE__ */ e.jsx(V, { cx: -5, cy: -2 })
      ] });
    case "persimmon":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("ellipse", { cy: 2, rx: 12.5, ry: 10, fill: t, ...d }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: 4, cy: 4, rx: 5, ry: 5, fill: a, opacity: 0.5 }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-7 C-6,-11 -9,-6 -4,-5 C-6,-2 -1,-2 0,-4 C1,-2 6,-2 4,-5 C9,-6 6,-11 0,-7Z", fill: r, ...d }),
        /* @__PURE__ */ e.jsx(re, { d: "M0,-7 L0,-10" }),
        /* @__PURE__ */ e.jsx(V, { cx: -6, cy: 1 })
      ] });
    case "onion":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,-13 C2,-8 12,-4 11,3 C10,10 5,12 0,12 C-5,12 -10,10 -11,3 C-12,-4 -2,-8 0,-13Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M-4,-6 Q-8,3 -4,11 M4,-6 Q8,3 4,11 M0,-9 L0,12", fill: "none", stroke: a, strokeWidth: 0.8, opacity: 0.6 }),
        /* @__PURE__ */ e.jsx("path", { d: "M-2,12 l-1,2 M0,12 l0,2.5 M2,12 l1,2", stroke: a, strokeWidth: 0.8 }),
        /* @__PURE__ */ e.jsx(V, { cx: -5, cy: 0 })
      ] });
    case "pomegranate":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("circle", { cy: 2, r: 11, fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M-4,-7 L-3.5,-13 L-1.5,-10 L0,-14 L1.5,-10 L3.5,-13 L4,-7Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: 4, cy: 4, rx: 5, ry: 5.5, fill: a, opacity: 0.45 }),
        /* @__PURE__ */ e.jsx(V, { cx: -5, cy: -1 })
      ] });
    case "lychee":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("circle", { cy: 1, r: 10.5, fill: t, ...d }),
        [-6, -2, 2, 6].flatMap((o) => [-5, -1, 3, 7].map((i) => Math.hypot(o, i - 1) < 9.5 ? /* @__PURE__ */ e.jsx("circle", { cx: o + (i % 2 ? 1 : 0), cy: i, r: 1.1, fill: a, opacity: 0.55 }, `${o}${i}`) : null)),
        /* @__PURE__ */ e.jsx(re, { d: "M0,-9 Q-1,-12 -3,-14" }),
        /* @__PURE__ */ e.jsx(ae, { c: r, d: "M-2,-12 Q-8,-16 -12,-11 Q-7,-9 -2,-12Z" })
      ] });
    case "lemon":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-13,0 C-13,-2 -11,-2 -10,-3 C-8,-9 8,-9 10,-3 C11,-2 13,-2 13,0 C13,2 11,2 10,3 C8,9 -8,9 -10,3 C-11,2 -13,2 -13,0Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: 3, cy: 3, rx: 6, ry: 3, fill: a, opacity: 0.6 }),
        /* @__PURE__ */ e.jsx(ae, { c: r, d: "M-2,-6 Q2,-14 9,-12 Q5,-6 -2,-6Z" }),
        /* @__PURE__ */ e.jsx(V, { cx: -4, cy: -3, rx: 3.5, ry: 1.4, rot: -10 })
      ] });
    case "pear":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,-11 C3,-11 4,-6 5,-3 C10,1 10,12 0,12 C-10,12 -10,1 -5,-3 C-4,-6 -3,-11 0,-11Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: 4, cy: 5, rx: 4, ry: 5, fill: a, opacity: 0.45 }),
        /* @__PURE__ */ e.jsx(re, { d: "M0,-11 Q0,-13 2,-14.5" }),
        /* @__PURE__ */ e.jsx(ae, { c: r, d: "M1,-13 Q6,-17 10,-13 Q5,-10 1,-13Z" }),
        /* @__PURE__ */ e.jsx(V, { cx: -4, cy: 2 })
      ] });
    case "asianpear":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("circle", { cy: 1.5, r: 11.5, fill: t, ...d }),
        [[-5, 0], [2, -4], [5, 3], [-2, 6], [-6, -5], [7, -2], [0, 2], [3, 8], [-8, 5]].map(([o, i], c) => /* @__PURE__ */ e.jsx("circle", { cx: o, cy: i, r: 0.6, fill: a }, c)),
        /* @__PURE__ */ e.jsx(re, { d: "M0,-10 L0.5,-13" }),
        /* @__PURE__ */ e.jsx(V, { cx: -5, cy: -3 })
      ] });
    case "fig":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,-12 C2,-8 11,-3 10,5 C9,11 4,13 0,13 C-4,13 -9,11 -10,5 C-11,-3 -2,-8 0,-12Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M3,-5 C8,0 8,7 4,11", fill: "none", stroke: a, strokeWidth: 2.2, strokeLinecap: "round", opacity: 0.7 }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-12 L0,-14.5", stroke: r, strokeWidth: 2, strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx(V, { cx: -5, cy: 3 })
      ] });
    case "strawberry":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,13 C-6,10 -12,2 -11,-3 C-10,-8 -4,-8 0,-7 C4,-8 10,-8 11,-3 C12,2 6,10 0,13Z", fill: t, ...d }),
        [[-6, -2], [-2, -3], [3, -3], [7, -2], [-7, 3], [-3, 2], [1, 2], [5, 3], [-4, 7], [0, 7], [3, 8], [0, 11]].map(([o, i], c) => /* @__PURE__ */ e.jsx("ellipse", { cx: o, cy: i, rx: 0.6, ry: 0.9, fill: a }, c)),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-7 L-3,-11 L-1,-8.5 L0,-13 L1,-8.5 L3,-11 L1.5,-7.5 L6,-8 L2,-6 Z M0,-7 L-6,-8 L-2,-6Z", fill: r, ...d })
      ] });
    case "cherry":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-5,0 Q-3,-8 2,-13 M6,-1 Q5,-8 2,-13", fill: "none", stroke: Le, strokeWidth: 1.3, strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx(ae, { c: r, d: "M2,-13 Q8,-16 12,-11 Q7,-9 2,-13Z" }),
        /* @__PURE__ */ e.jsx("circle", { cx: -5, cy: 5, r: 6.5, fill: t, ...d }),
        /* @__PURE__ */ e.jsx("circle", { cx: 6, cy: 4.5, r: 6.2, fill: t, ...d }),
        /* @__PURE__ */ e.jsx("circle", { cx: -7, cy: 3, r: 1.6, fill: a, opacity: 0.8 }),
        /* @__PURE__ */ e.jsx("circle", { cx: 4, cy: 2.5, r: 1.5, fill: a, opacity: 0.8 })
      ] });
    case "berries":
    case "sprouts":
    case "blueberries": {
      const o = [[-6, 5, 6], [6, 5, 6], [0, -4, 6.2], [-1, 9, 4.5]];
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        n === "sprouts" && /* @__PURE__ */ e.jsx(ae, { c: Ee, d: "M-12,-4 Q-10,-13 0,-12 Q-8,-7 -12,-4Z" }),
        o.map(([i, c, h], m) => /* @__PURE__ */ e.jsxs("g", { children: [
          /* @__PURE__ */ e.jsx("circle", { cx: i, cy: c, r: h, fill: t, ...d }),
          n === "blueberries" && /* @__PURE__ */ e.jsx("path", { d: `M${i - 1.5},${c - h + 2.3} l1.5,1.2 l1.5,-1.2`, stroke: s.dark ?? "#222", strokeWidth: 0.9, fill: "none" }),
          n === "sprouts" && /* @__PURE__ */ e.jsx("path", { d: `M${i - h * 0.6},${c} Q${i},${c - h * 0.6} ${i + h * 0.6},${c}`, stroke: a, fill: "none", strokeWidth: 0.8 }),
          /* @__PURE__ */ e.jsx("circle", { cx: i - h * 0.35, cy: c - h * 0.35, r: h * 0.22, fill: n === "blueberries" ? a : "#fff", opacity: 0.55 })
        ] }, m))
      ] });
    }
    case "raspberry": {
      const o = [[-5, [-6, -2, 2, 6]], [0, [-7, -3.5, 0, 3.5, 7]], [5, [-5, -1.7, 1.7, 5]], [9.5, [-2.5, 2.5]]];
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        o.flatMap(([i, c]) => c.map((h) => /* @__PURE__ */ e.jsxs("g", { children: [
          /* @__PURE__ */ e.jsx("circle", { cx: h, cy: i, r: 2.9, fill: t, ...d, strokeWidth: 0.6 }),
          /* @__PURE__ */ e.jsx("circle", { cx: h - 0.8, cy: i - 0.8, r: 0.8, fill: a })
        ] }, `${h},${i}`))),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-8 L-5,-11 L-1.5,-10 L0,-14 L1.5,-10 L5,-11Z", fill: r, ...d })
      ] });
    }
    case "grapes": {
      const o = [[-6, -4], [0, -4], [6, -4], [-3, 2], [3, 2], [0, 8]];
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx(re, { d: "M0,-8 Q1,-12 4,-14" }),
        /* @__PURE__ */ e.jsx(ae, { c: r, d: "M1,-9 Q-6,-17 -12,-10 Q-6,-6 1,-9Z" }),
        o.map(([i, c], h) => /* @__PURE__ */ e.jsxs("g", { children: [
          /* @__PURE__ */ e.jsx("circle", { cx: i, cy: c, r: 3.6, fill: t, ...d }),
          /* @__PURE__ */ e.jsx("circle", { cx: i - 1.1, cy: c - 1.1, r: 0.9, fill: a })
        ] }, h))
      ] });
    }
    case "corn":
      return /* @__PURE__ */ e.jsxs("g", { transform: "rotate(-30)", children: [
        /* @__PURE__ */ e.jsx("ellipse", { rx: 5.5, ry: 12.5, fill: t, ...d }),
        [-8, -4, 0, 4, 8].map((o) => /* @__PURE__ */ e.jsx("path", { d: `M-5,${o} Q0,${o + 1.2} 5,${o}`, stroke: a, strokeWidth: 0.7, fill: "none" }, o)),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-12 L0,12", stroke: a, strokeWidth: 0.6 }),
        /* @__PURE__ */ e.jsx("path", { d: "M-1,13 C-10,6 -10,-4 -6,-11 C-6,-2 -4,6 1,12Z", fill: r, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M1,13 C10,6 10,-2 7,-8 C6,0 4,6 -1,12Z", fill: r, ...d })
      ] });
    case "zucchini":
    case "cucumber":
      return /* @__PURE__ */ e.jsxs("g", { transform: "rotate(-40)", children: [
        /* @__PURE__ */ e.jsx("rect", { x: -5, y: -12, width: 10, height: 25, rx: 5, fill: t, ...d }),
        n === "zucchini" ? /* @__PURE__ */ e.jsx("path", { d: "M-2,-10 L-2,11 M2,-10 L2,11", stroke: a, strokeWidth: 0.9, opacity: 0.7 }) : [[-2, -6], [2, -2], [-2, 3], [2, 7]].map(([o, i], c) => /* @__PURE__ */ e.jsx("circle", { cx: o, cy: i, r: 0.8, fill: a }, c)),
        /* @__PURE__ */ e.jsx("rect", { x: -2, y: -15, width: 4, height: 4, rx: 1, fill: "#6a8a3a", ...d }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: -2.5, cy: -2, rx: 1, ry: 6, fill: "#fff", opacity: 0.35 })
      ] });
    case "carrot":
      return /* @__PURE__ */ e.jsxs("g", { transform: "rotate(-25)", children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,-6 Q-4,-12 -6,-15 M0,-6 Q0,-12 1,-16 M0,-6 Q4,-11 7,-13", stroke: r, strokeWidth: 2.2, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx("path", { d: "M-5,-6 Q0,-8 5,-6 Q3,4 0,14 Q-3,4 -5,-6Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M-3,-1 l2.5,0.5 M1,3 l2,0.3 M-2,7 l2,0.3", stroke: a, strokeWidth: 0.8, strokeLinecap: "round" })
      ] });
    case "asparagus":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        [-5, 0, 5].map((o, i) => /* @__PURE__ */ e.jsxs("g", { transform: `rotate(${(i - 1) * 8} ${o} 12)`, children: [
          /* @__PURE__ */ e.jsx("path", { d: `M${o - 2},13 L${o - 2},-7 Q${o},-14 ${o + 2},-7 L${o + 2},13Z`, fill: t, ...d }),
          /* @__PURE__ */ e.jsx("path", { d: `M${o - 2},-6 Q${o},-14 ${o + 2},-6 Q${o},-8 ${o - 2},-6Z`, fill: a }),
          /* @__PURE__ */ e.jsx("path", { d: `M${o - 2},0 l2,-1.5 M${o + 2},5 l-2,-1.5`, stroke: a, strokeWidth: 0.8 })
        ] }, o)),
        /* @__PURE__ */ e.jsx("rect", { x: -8, y: 6, width: 16, height: 3, fill: "#c43a3a", ...d })
      ] });
    case "rhubarb":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-9,-6 C-15,-13 -3,-18 1,-12 C7,-17 16,-8 7,-5 C10,0 -12,0 -9,-6Z", fill: r, ...d }),
        [-4, 0, 4].map((o, i) => /* @__PURE__ */ e.jsx("path", { d: `M${o - 1.8},-3 L${o - 1.5 + i},14 L${o + 1.5 + i},14 L${o + 1.8},-3Z`, fill: t, ...d }, o)),
        /* @__PURE__ */ e.jsx("path", { d: "M-4,-1 L-4,4 M0,-1 L0.5,4", stroke: a, strokeWidth: 1.2, opacity: 0.8 })
      ] });
    case "leek":
      return /* @__PURE__ */ e.jsxs("g", { transform: "rotate(-20)", children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-3,-2 C-8,-10 -9,-13 -10,-15 L-6,-15 L-1,-6 L1,-14 L4,-15 L3,-4 C6,-9 9,-13 11,-14 L9,-9 L3,-2Z", fill: r, ...d }),
        /* @__PURE__ */ e.jsx("rect", { x: -3.5, y: -4, width: 7, height: 17, rx: 2, fill: t, ...d }),
        /* @__PURE__ */ e.jsx("rect", { x: -3.5, y: -4, width: 7, height: 5, fill: a, opacity: 0.7 }),
        /* @__PURE__ */ e.jsx("path", { d: "M-2,13 l-1,2 M0,13 l0,2.5 M2,13 l1,2", stroke: "#a89878", strokeWidth: 0.8 })
      ] });
    case "ramp":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-2,4 C-12,-2 -12,-12 -7,-15 C-4,-9 -3,-3 -2,4Z", fill: r, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M2,4 C12,-2 12,-11 8,-15 C5,-9 3,-3 2,4Z", fill: r, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M-1.5,3 L-1.5,9 M1.5,3 L1.5,9", stroke: a, strokeWidth: 2.4 }),
        /* @__PURE__ */ e.jsx("ellipse", { cy: 11, rx: 3.5, ry: 3, fill: t, ...d })
      ] });
    case "fiddlehead":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M5,13 C5,5 -9,4 -9,-3 C-9,-11 5,-13 7,-5 C8,0 2,2 0,-2 C-1,-4 1,-6 2.5,-4.5", fill: "none", stroke: kn, strokeWidth: 4.4, strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx("path", { d: "M5,13 C5,5 -9,4 -9,-3 C-9,-11 5,-13 7,-5 C8,0 2,2 0,-2 C-1,-4 1,-6 2.5,-4.5", fill: "none", stroke: t, strokeWidth: 3, strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx("path", { d: "M-7,-8 l-2,-1.5 M-4,4 l-2,1", stroke: a, strokeWidth: 1.2, strokeLinecap: "round" })
      ] });
    case "pod":
      return /* @__PURE__ */ e.jsxs("g", { transform: "rotate(-30)", children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-13,2 C-6,-7 6,-7 13,-2 C6,5 -6,7 -13,2Z", fill: t, ...d }),
        [-7, -2.5, 2, 6.5].map((o) => /* @__PURE__ */ e.jsx("circle", { cx: o, cy: 0, r: 2.4, fill: a, ...d, strokeWidth: 0.5 }, o)),
        /* @__PURE__ */ e.jsx("path", { d: "M13,-2 q2,-2 1,-4", stroke: t, strokeWidth: 1.4, fill: "none" })
      ] });
    case "lettuce":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,12 C-10,12 -14,4 -12,-2 C-14,-8 -8,-12 -4,-10 C-2,-14 4,-14 5,-10 C10,-12 14,-6 12,-1 C14,5 9,12 0,12Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,10 C-6,10 -8,4 -7,0 C-8,-5 -3,-7 0,-5 C3,-7 8,-5 7,0 C8,4 6,10 0,10Z", fill: a, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,10 L0,-4 M0,4 L-4,0 M0,6 L4,2", stroke: r, strokeWidth: 0.8, fill: "none" })
      ] });
    case "kale":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,14 C-1,6 -2,0 -1,-6 C-6,-6 -10,-10 -8,-13 C-5,-12 -4,-14 -1,-14 C1,-15 3,-13 5,-13 C8,-14 10,-11 8,-9 C11,-7 10,-3 6,-3 C9,0 7,4 2,3 C2,7 1,10 0,14Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M-8,-1 C-12,-1 -13,4 -9,5 C-11,9 -5,10 -2,6Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,14 Q0,0 2,-12 M1,-3 L6,-7 M0,3 L-6,2", stroke: a, strokeWidth: 1, fill: "none" })
      ] });
    case "radicchio":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("circle", { cy: 1, r: 11.5, fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M-7,8 Q-2,0 -6,-8 M0,11 Q2,1 0,-10 M7,8 Q3,0 7,-7", stroke: a, strokeWidth: 1.4, fill: "none" }),
        /* @__PURE__ */ e.jsx("path", { d: "M-11,1 Q-6,-2 -3,4", stroke: a, strokeWidth: 0.8, fill: "none" }),
        /* @__PURE__ */ e.jsx(V, { cx: -5, cy: -5 })
      ] });
    case "cabbage":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("circle", { cy: 1, r: 11.5, fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M-11,2 C-9,-8 -2,-10 2,-10 C-4,-6 -6,2 -4,11", fill: "none", stroke: a, strokeWidth: 1 }),
        /* @__PURE__ */ e.jsx("path", { d: "M11,1 C9,-7 4,-10 0,-10 C5,-6 7,2 5,11", fill: "none", stroke: a, strokeWidth: 1 }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-10 L0,11 M0,-2 L-3,-5 M0,3 L3,0", stroke: a, strokeWidth: 0.8, opacity: 0.8 })
      ] });
    case "broccoli":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-3,2 L-4,14 L4,14 L3,2Z", fill: a, ...d }),
        [[-7, -2, 5], [0, -6, 6], [7, -2, 5], [-3, -10, 4], [4, -10, 4], [0, 1, 4.5]].map(([o, i, c], h) => /* @__PURE__ */ e.jsx("circle", { cx: o, cy: i, r: c, fill: t, ...d }, h)),
        [[-7, -3], [0, -7], [7, -3], [3, -10]].map(([o, i], c) => /* @__PURE__ */ e.jsx("circle", { cx: o, cy: i, r: 1, fill: a }, c))
      ] });
    case "cauliflower":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-13,6 C-12,-2 -8,2 -6,6 Z M13,6 C12,-2 8,2 6,6Z", fill: a, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M-12,6 C-6,14 6,14 12,6 L0,9Z", fill: a, ...d }),
        [[-6, 0, 5], [0, -4, 6], [6, 0, 5], [-2, 4, 4], [3, 4, 4], [0, -9, 3.5]].map(([o, i, c], h) => /* @__PURE__ */ e.jsx("circle", { cx: o, cy: i, r: c, fill: t, ...d }, h))
      ] });
    case "pumpkin":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("ellipse", { cx: -5.5, cy: 2, rx: 7, ry: 10, fill: t, ...d }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: 5.5, cy: 2, rx: 7, ry: 10, fill: t, ...d }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: 0, cy: 2, rx: 5.5, ry: 10.5, fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-8 Q0,-12 3,-14", stroke: Le, strokeWidth: 2.4, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx("path", { d: "M3,-10 q5,-3 7,1", stroke: r, strokeWidth: 1, fill: "none" }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: -1.5, cy: -2, rx: 1.2, ry: 5, fill: "#fff", opacity: 0.3 })
      ] });
    case "butternut":
      return /* @__PURE__ */ e.jsxs("g", { transform: "rotate(-20)", children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-3.5,-11 Q0,-13 3.5,-11 L4,-3 C10,0 10,13 0,13 C-10,13 -10,0 -4,-3Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M-5,3 Q0,1 5,3", stroke: a, strokeWidth: 0.8, fill: "none" }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-12 L0,-15", stroke: Le, strokeWidth: 2.2, strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: -3, cy: 4, rx: 1.4, ry: 4, fill: "#fff", opacity: 0.35 })
      ] });
    case "garlic":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,-13 C1,-8 11,-4 10,4 C9,10 5,12 0,12 C-5,12 -9,10 -10,4 C-11,-4 -1,-8 0,-13Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-8 Q-6,2 -2,12 M0,-8 Q6,2 2,12 M-4,-4 Q-10,4 -6,11 M4,-4 Q10,4 6,11", fill: "none", stroke: a, strokeWidth: 0.8, opacity: 0.75 }),
        /* @__PURE__ */ e.jsx("path", { d: "M-2,12 l-1,2 M0,12 l0,2.5 M2,12 l1,2", stroke: "#a89878", strokeWidth: 0.8 })
      ] });
    case "beet":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-1,-4 L-6,-13 M1,-4 L5,-14", stroke: a, strokeWidth: 1.4 }),
        /* @__PURE__ */ e.jsx("path", { d: "M-6,-13 C-12,-12 -11,-5 -6,-6 Z M5,-14 C11,-14 12,-7 6,-7Z", fill: r, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-5 C7,-5 10,0 9,4 C8,8 4,9 1,10 L0,15 L-1,10 C-4,9 -8,8 -9,4 C-10,0 -7,-5 0,-5Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx(V, { cx: -4, cy: 0 })
      ] });
    case "potato":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-12,0 C-13,-7 -3,-10 3,-9 C10,-8 13,-2 11,4 C9,10 -2,11 -7,8 C-10,6 -12,4 -12,0Z", fill: t, ...d }),
        [[-5, -3], [3, -4], [6, 3], [-2, 4]].map(([o, i], c) => /* @__PURE__ */ e.jsx("path", { d: `M${o - 1},${i} q1,-1 2,0`, stroke: a, strokeWidth: 0.9, fill: "none" }, c)),
        /* @__PURE__ */ e.jsx(V, { cx: -5, cy: -5 })
      ] });
    case "sweetpotato":
      return /* @__PURE__ */ e.jsxs("g", { transform: "rotate(-25)", children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-14,0 C-8,-7 6,-8 14,-1 C6,6 -8,7 -14,0Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M-6,-2 l3,0.5 M2,1 l3,0.4 M-2,3 l2,0", stroke: a, strokeWidth: 0.9, strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: -2, cy: -3, rx: 5, ry: 1.2, fill: "#fff", opacity: 0.3 })
      ] });
    case "chestnut":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-11,4 C-11,-6 -3,-12 0,-13 C3,-12 11,-6 11,4 C11,9 -11,9 -11,4Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M-11,4 C-11,10 11,10 11,4 C6,6 -6,6 -11,4Z", fill: a, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-13 l0,-1.5", stroke: a, strokeWidth: 2, strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx(V, { cx: -4, cy: -4, rx: 3.5, ry: 1.6 })
      ] });
    case "artichoke":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-1.5,10 L-2,15 L2,15 L1.5,10Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("ellipse", { cy: 0, rx: 10, ry: 11, fill: t, ...d }),
        [[-6, 6], [0, 7], [6, 6], [-7, 0], [-2, 1], [3, 1], [8, 0], [-5, -5], [0, -5], [5, -5], [-2, -10], [2, -10]].map(([o, i], c) => /* @__PURE__ */ e.jsx("path", { d: `M${o - 3},${i + 1} Q${o},${i - 4} ${o + 3},${i + 1}`, fill: "none", stroke: a, strokeWidth: 1.1 }, c))
      ] });
    case "kiwi":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("circle", { r: 12.5, fill: s.dark ?? "#6a4a2a", ...d }),
        /* @__PURE__ */ e.jsx("circle", { r: 10.5, fill: t }),
        Array.from({ length: 12 }, (o, i) => {
          const c = i * 30 * Math.PI / 180;
          return /* @__PURE__ */ e.jsx("ellipse", { cx: Math.sin(c) * 5.5, cy: -Math.cos(c) * 5.5, rx: 0.6, ry: 1.3, transform: `rotate(${i * 30} ${Math.sin(c) * 5.5} ${-Math.cos(c) * 5.5})`, fill: "#1a1a1a" }, i);
        }),
        /* @__PURE__ */ e.jsx("ellipse", { rx: 3.5, ry: 2.5, fill: a })
      ] });
    case "citrushalf":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("circle", { r: 12.5, fill: t, ...d }),
        /* @__PURE__ */ e.jsx("circle", { r: 11, fill: "#f8eedc" }),
        /* @__PURE__ */ e.jsx("circle", { r: 9.8, fill: a }),
        Array.from({ length: 8 }, (o, i) => {
          const c = i * 45 * Math.PI / 180;
          return /* @__PURE__ */ e.jsx("line", { x1: 0, y1: 0, x2: Math.sin(c) * 10, y2: -Math.cos(c) * 10, stroke: "#f8eedc", strokeWidth: 1.1 }, i);
        }),
        /* @__PURE__ */ e.jsx("circle", { r: 1.6, fill: "#f8eedc" }),
        /* @__PURE__ */ e.jsx("circle", { r: 12.5, fill: "none", ...d })
      ] });
    case "mango":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-11,4 C-13,-6 -3,-13 5,-11 C13,-8 13,4 7,9 C1,13 -8,12 -11,4Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M-9,3 C-11,-4 -4,-9 1,-9 C-3,-5 -5,1 -9,3Z", fill: a, opacity: 0.75 }),
        /* @__PURE__ */ e.jsx(re, { d: "M5,-11 L6,-13.5" }),
        /* @__PURE__ */ e.jsx(ae, { c: r, d: "M6,-13 Q12,-16 14,-11 Q9,-10 6,-13Z" })
      ] });
    case "pomelo":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,-12 C7,-12 13,-6 13,2 C13,9 7,13 0,13 C-7,13 -13,9 -13,2 C-13,-6 -7,-12 0,-12Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: 4, cy: 5, rx: 6, ry: 5, fill: a, opacity: 0.35 }),
        /* @__PURE__ */ e.jsx(ae, { c: r, d: "M0,-11 Q5,-17 11,-13 Q6,-9 0,-11Z" }),
        /* @__PURE__ */ e.jsx(V, { cx: -6, cy: -3 })
      ] });
    case "fennel":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-3,-3 L-6,-12 M0,-3 L0,-13 M3,-3 L6,-12", stroke: a, strokeWidth: 2 }),
        [[-6, -12], [0, -13], [6, -12]].map(([o, i], c) => /* @__PURE__ */ e.jsx("path", { d: `M${o},${i} l-3,-2 M${o},${i} l3,-2 M${o},${i + 2} l-3,-1 M${o},${i + 2} l3,-1`, stroke: r, strokeWidth: 1 }, c)),
        /* @__PURE__ */ e.jsx("path", { d: "M-4,-4 C-12,-2 -12,10 -4,12 C-1,13 1,13 4,12 C12,10 12,-2 4,-4Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-3 Q-3,4 -1,12 M0,-3 Q3,4 1,12", stroke: a, strokeWidth: 0.8, fill: "none", opacity: 0.6 })
      ] });
    case "drop":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,-13 C4,-6 10,-1 10,4 C10,10 5,13 0,13 C-5,13 -10,10 -10,4 C-10,-1 -4,-6 0,-13Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M-5,2 C-5,-1 -3,-4 -1,-6", stroke: a, strokeWidth: 2.2, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx("path", { d: "M3,6 l1,-3 l1,2 l2,-1 l-1,3 l2,1 l-3,0 l0,2 l-2,-2 l-2,1 l1,-2 l-2,-1Z", fill: "#c43a2a", opacity: 0.85 })
      ] });
    case "pepper":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-9,-5 C-12,4 -8,12 -3,11 C-1,13 1,13 3,11 C8,12 12,4 9,-5 C6,-8 -6,-8 -9,-5Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-6 Q-1,4 0,11", stroke: "#00000033", strokeWidth: 1, fill: "none" }),
        /* @__PURE__ */ e.jsx("path", { d: "M-4,-7 Q0,-9 4,-7 L2,-5 L-2,-5Z", fill: a, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-8 Q0,-12 3,-14", stroke: a, strokeWidth: 2, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx(V, { cx: -5, cy: -1, rx: 1.5, ry: 3.5, rot: 10 })
      ] });
    case "mushroom":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-4,1 L-5,12 Q0,14 5,12 L4,1Z", fill: a, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M-13,2 C-13,-10 13,-10 13,2 Q0,4.5 -13,2Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: -5, cy: -4, rx: 3, ry: 1.4, fill: "#fff", opacity: 0.35 })
      ] });
    case "vinetomato":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-12,-10 Q0,-14 12,-9 M-6,-11 L-6,-6 M3,-12 L4,-4", stroke: a, strokeWidth: 1.5, fill: "none", strokeLinecap: "round" }),
        [[-6, 0, 6], [5, 2, 6.5], [-1, 9, 5]].map(([o, i, c], h) => /* @__PURE__ */ e.jsxs("g", { children: [
          /* @__PURE__ */ e.jsx("circle", { cx: o, cy: i, r: c, fill: t, ...d }),
          /* @__PURE__ */ e.jsx("circle", { cx: o - c * 0.4, cy: i - c * 0.4, r: c * 0.22, fill: "#fff", opacity: 0.5 })
        ] }, h))
      ] });
    case "eggplant":
      return /* @__PURE__ */ e.jsxs("g", { transform: "rotate(-30)", children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,-8 C6,-8 8,-2 8,4 C8,11 4,14 0,14 C-4,14 -8,11 -8,4 C-8,-2 -6,-8 0,-8Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M-5,-8 Q0,-12 5,-8 L3,-5 L0,-7 L-3,-5Z", fill: r, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-11 L0,-15", stroke: r, strokeWidth: 2.2, strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: -3.5, cy: 2, rx: 1.4, ry: 5, fill: "#fff", opacity: 0.35 })
      ] });
    case "watermelon":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-13,-2 A13,13 0 0 0 13,-2Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M-11,-2 A11,11 0 0 0 11,-2Z", fill: "#f4f0d8" }),
        /* @__PURE__ */ e.jsx("path", { d: "M-10,-2 A10,10 0 0 0 10,-2Z", fill: a }),
        [[-5, 1], [0, 3], [5, 1], [-2, 6], [3, 6]].map(([o, i], c) => /* @__PURE__ */ e.jsx("ellipse", { cx: o, cy: i, rx: 0.8, ry: 1.3, fill: s.dark ?? "#1a1a1a" }, c)),
        /* @__PURE__ */ e.jsx("path", { d: "M-13,-2 L13,-2", ...d })
      ] });
    case "melon":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("circle", { cy: 1, r: 12, fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M-9,-6 Q0,-2 9,-6 M-11,1 Q0,5 11,1 M-9,8 Q0,11 9,8 M-4,-10 Q-1,1 -5,12 M4,-10 Q1,1 5,12", stroke: a, strokeWidth: 0.9, fill: "none", opacity: 0.8 }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-11 L1,-14", stroke: r, strokeWidth: 2, strokeLinecap: "round" })
      ] });
    case "husk":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,-13 C7,-9 12,-1 9,6 C7,11 3,13 0,13 C-3,13 -7,11 -9,6 C-12,-1 -7,-9 0,-13Z", fill: a, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-13 L0,13 M0,-13 C-5,-5 -6,5 -3,12 M0,-13 C5,-5 6,5 3,12", stroke: "#c9b07a", strokeWidth: 0.8, fill: "none" }),
        /* @__PURE__ */ e.jsx("circle", { cy: 4, r: 5, fill: t, ...d }),
        /* @__PURE__ */ e.jsx("circle", { cx: -1.6, cy: 2.4, r: 1.2, fill: "#fff", opacity: 0.6 })
      ] });
    case "morel":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-3,5 L-4,13 Q0,14.5 4,13 L3,5Z", fill: "#efe4d2", ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-14 C7,-12 9,-2 7,6 Q0,8 -7,6 C-9,-2 -7,-12 0,-14Z", fill: t, ...d }),
        [[-3, -8], [2, -9], [-4, -2], [1, -3], [5, -2], [-2, 3], [3, 3]].map(([o, i], c) => /* @__PURE__ */ e.jsx("ellipse", { cx: o, cy: i, rx: 1.6, ry: 2.2, fill: a }, c))
      ] });
    case "durian":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("ellipse", { cy: 1, rx: 11, ry: 12, fill: t, ...d }),
        Array.from({ length: 14 }, (o, i) => {
          const c = i * 360 / 14;
          return /* @__PURE__ */ e.jsx("path", { d: "M-1.6,-11.5 L0,-15 L1.6,-11.5Z", fill: t, ...d, transform: `rotate(${c} 0 1)` }, i);
        }),
        [[-4, -3], [3, -5], [5, 3], [-3, 5], [0, 0]].map(([o, i], c) => /* @__PURE__ */ e.jsx("path", { d: `M${o - 1.5},${i + 1} L${o},${i - 1.5} L${o + 1.5},${i + 1}Z`, fill: a }, c)),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-11 L0,-15", stroke: "#6b4423", strokeWidth: 2, strokeLinecap: "round" })
      ] });
    case "mangosteen":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("circle", { cy: 2, r: 11, fill: t, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-7 C-6,-11 -9,-6 -4,-5 C-6,-2 -1,-2 0,-4 C1,-2 6,-2 4,-5 C9,-6 6,-11 0,-7Z", fill: r, ...d }),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-8 L0,-12", stroke: r, strokeWidth: 2, strokeLinecap: "round" }),
        /* @__PURE__ */ e.jsx("circle", { cx: -4, cy: -1, r: 1.8, fill: "#fff", opacity: 0.35 })
      ] });
    case "rambutan":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        Array.from({ length: 18 }, (o, i) => {
          const c = i * 360 / 18;
          return /* @__PURE__ */ e.jsx("path", { d: "M0,-9.5 Q2,-13 0.5,-15", stroke: a, strokeWidth: 1.2, fill: "none", strokeLinecap: "round", transform: `rotate(${c} 0 1)` }, i);
        }),
        /* @__PURE__ */ e.jsx("circle", { cy: 1, r: 10, fill: t, ...d }),
        [[-4, -3], [3, -4], [5, 4], [-3, 5], [0, 0]].map(([o, i], c) => /* @__PURE__ */ e.jsx("path", { d: `M${o},${i} q1.5,-2 0.5,-3.5`, stroke: a, strokeWidth: 1, fill: "none" }, c))
      ] });
    case "pricklypear":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M0,-12 C7,-12 10,-4 9,4 C8,10 4,13 0,13 C-4,13 -8,10 -9,4 C-10,-4 -7,-12 0,-12Z", fill: t, ...d }),
        /* @__PURE__ */ e.jsx("ellipse", { cx: 4, cy: 4, rx: 4.5, ry: 6, fill: a, opacity: 0.5 }),
        [[-4, -6], [2, -8], [5, -2], [-6, 1], [-1, 0], [3, 5], [-4, 7], [1, 10]].map(([o, i], c) => /* @__PURE__ */ e.jsxs("g", { children: [
          /* @__PURE__ */ e.jsx("circle", { cx: o, cy: i, r: 0.9, fill: "#f4e8b0" }),
          /* @__PURE__ */ e.jsx("path", { d: `M${o},${i} l1.2,-1.2 M${o},${i} l-1.2,-1.2`, stroke: "#f4e8b0", strokeWidth: 0.5 })
        ] }, c))
      ] });
    case "koreanmelon":
      return /* @__PURE__ */ e.jsxs("g", { transform: "rotate(-20)", children: [
        /* @__PURE__ */ e.jsx("ellipse", { rx: 9.5, ry: 13, fill: t, ...d }),
        [-5, 0, 5].map((o) => /* @__PURE__ */ e.jsx("path", { d: `M${o},-12.5 Q${o * 1.3},0 ${o},12.5`, stroke: a, strokeWidth: 1.4, fill: "none" }, o)),
        /* @__PURE__ */ e.jsx("path", { d: "M0,-13 L0,-15.5", stroke: "#5a7a3a", strokeWidth: 1.8, strokeLinecap: "round" })
      ] });
    case "dates":
      return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsx("path", { d: "M-11,-12 Q0,-8 11,-13", stroke: "#8a6a3a", strokeWidth: 1.4, fill: "none" }),
        [[-7, -9], [-1, -8], [6, -10], [-4, -1], [3, -2], [0, 6]].map(([o, i], c) => /* @__PURE__ */ e.jsxs("g", { children: [
          /* @__PURE__ */ e.jsx("ellipse", { cx: o, cy: i + 4, rx: 3.6, ry: 5.2, fill: c > 3 ? a : t, ...d }),
          /* @__PURE__ */ e.jsx("ellipse", { cx: o - 1.2, cy: i + 2, rx: 0.9, ry: 1.8, fill: "#fff", opacity: 0.4 })
        ] }, c))
      ] });
  }
}
function Jn({ art: n, colors: s }) {
  return qn(n, s);
}
const Yn = { local: "rim-gold", import: "rim-copper", yearround: "rim-silver" }, Xn = { local: "field-local", import: "field-import", yearround: "field-year" };
function et() {
  return /* @__PURE__ */ e.jsx("svg", { width: "0", height: "0", style: { position: "absolute" }, "aria-hidden": !0, children: /* @__PURE__ */ e.jsxs("defs", { children: [
    /* @__PURE__ */ e.jsxs("linearGradient", { id: "rim-gold", x1: "0", y1: "0", x2: "1", y2: "1", children: [
      /* @__PURE__ */ e.jsx("stop", { offset: "0", stopColor: "#f6e2a2" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "0.45", stopColor: "#c99a3e" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "0.7", stopColor: "#8a6424" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "1", stopColor: "#e2c27a" })
    ] }),
    /* @__PURE__ */ e.jsxs("linearGradient", { id: "rim-copper", x1: "0", y1: "0", x2: "1", y2: "1", children: [
      /* @__PURE__ */ e.jsx("stop", { offset: "0", stopColor: "#f4c4a0" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "0.45", stopColor: "#c0703e" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "0.7", stopColor: "#7e3e1e" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "1", stopColor: "#dc9c72" })
    ] }),
    /* @__PURE__ */ e.jsxs("linearGradient", { id: "rim-silver", x1: "0", y1: "0", x2: "1", y2: "1", children: [
      /* @__PURE__ */ e.jsx("stop", { offset: "0", stopColor: "#ffffff" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "0.45", stopColor: "#b4b8bc" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "0.7", stopColor: "#70767c" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "1", stopColor: "#d8dcdf" })
    ] }),
    /* @__PURE__ */ e.jsxs("radialGradient", { id: "field-local", cx: "0.35", cy: "0.3", r: "0.8", children: [
      /* @__PURE__ */ e.jsx("stop", { offset: "0", stopColor: "#fffaf0" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "1", stopColor: "#efe2c4" })
    ] }),
    /* @__PURE__ */ e.jsxs("radialGradient", { id: "field-import", cx: "0.35", cy: "0.3", r: "0.8", children: [
      /* @__PURE__ */ e.jsx("stop", { offset: "0", stopColor: "#f7fbfb" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "1", stopColor: "#d6e4e6" })
    ] }),
    /* @__PURE__ */ e.jsxs("radialGradient", { id: "field-year", cx: "0.35", cy: "0.3", r: "0.8", children: [
      /* @__PURE__ */ e.jsx("stop", { offset: "0", stopColor: "#f6faef" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "1", stopColor: "#d9e4c8" })
    ] }),
    /* @__PURE__ */ e.jsxs("radialGradient", { id: "center-disk", cx: "0.4", cy: "0.35", r: "0.75", children: [
      /* @__PURE__ */ e.jsx("stop", { offset: "0", stopColor: "#fffaf0" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "1", stopColor: "#efe4cc" })
    ] }),
    /* @__PURE__ */ e.jsxs("radialGradient", { id: "center-disk-dark", cx: "0.4", cy: "0.35", r: "0.75", children: [
      /* @__PURE__ */ e.jsx("stop", { offset: "0", stopColor: "#2e281f" }),
      /* @__PURE__ */ e.jsx("stop", { offset: "1", stopColor: "#1a1611" })
    ] }),
    /* @__PURE__ */ e.jsx("filter", { id: "pin-shadow", x: "-50%", y: "-50%", width: "200%", height: "200%", children: /* @__PURE__ */ e.jsx("feDropShadow", { dx: "0", dy: "1.6", stdDeviation: "1.6", floodColor: "#3a2a10", floodOpacity: "0.35" }) }),
    /* @__PURE__ */ e.jsx("filter", { id: "soft-shadow", x: "-20%", y: "-20%", width: "140%", height: "140%", children: /* @__PURE__ */ e.jsx("feDropShadow", { dx: "0", dy: "6", stdDeviation: "10", floodColor: "#3a2a10", floodOpacity: "0.18" }) })
  ] }) });
}
const Ge = v.memo(function({ item: s, r: t, status: a = "season" }) {
  const r = (t - 3.2) / 14.5;
  return /* @__PURE__ */ e.jsxs("g", { className: `badge s-${a}`, children: [
    a === "peak" && /* @__PURE__ */ e.jsx("circle", { className: "peak-halo", r: t + 5, fill: "none", stroke: s.colors.main, strokeWidth: 2 }),
    /* @__PURE__ */ e.jsx("circle", { r: t + 2.2, fill: `url(#${Yn[s.origin]})`, filter: "url(#pin-shadow)" }),
    /* @__PURE__ */ e.jsx("circle", { r: t - 0.3, fill: `url(#${Xn[s.origin]})`, stroke: "#00000026", strokeWidth: 0.6 }),
    /* @__PURE__ */ e.jsx("g", { transform: `scale(${r})`, children: /* @__PURE__ */ e.jsx(Jn, { art: s.art, colors: s.colors }) }),
    /* @__PURE__ */ e.jsx(
      "path",
      {
        d: `M${-t * 0.72},${-t * 0.18} A${t * 0.74},${t * 0.74} 0 0 1 ${-t * 0.1},${-t * 0.73}`,
        stroke: "#fff",
        strokeWidth: t * 0.1,
        strokeLinecap: "round",
        fill: "none",
        opacity: 0.6
      }
    )
  ] });
});
function ze({ item: n, size: s = 32, status: t }) {
  return /* @__PURE__ */ e.jsx("svg", { width: s, height: s, viewBox: "-22 -22 44 44", "aria-hidden": !0, className: "mini-badge", children: /* @__PURE__ */ e.jsx(Ge, { item: n, r: 18, status: t === "peak" ? "season" : t }) });
}
const xn = v.createContext({ status: "loading" }), nt = 3 * 60 * 60 * 1e3;
function tt({ children: n }) {
  const [s, t] = v.useState({ status: "loading" });
  return v.useEffect(() => {
    let a = !0;
    const r = new AbortController(), l = () => Bn(r.signal).then((i) => a && t({ status: "ready", byItem: i })).catch(() => a && t((i) => i.status === "ready" ? i : { status: "error" }));
    l();
    const o = setInterval(l, nt);
    return () => {
      a = !1, r.abort(), clearInterval(o);
    };
  }, []), /* @__PURE__ */ e.jsx(xn.Provider, { value: s, children: n });
}
const _e = () => v.useContext(xn), st = { winter: "#e9eff2", spring: "#6a4a30", summer: "#77583a", autumn: "#6e4a2e" }, en = {
  winter: ["#8a7a5a", "#9a8a6a", "#7a6a4e"],
  spring: ["#8fcf5a", "#a8dc6a", "#7abf4a", "#b6e27a"],
  summer: ["#4f9a3a", "#3f8a32", "#5fae44", "#6ab84a"],
  autumn: ["#c9a24a", "#b8903a", "#d9b45a", "#a88a3a"]
}, at = { winter: 12, spring: 30, summer: 44, autumn: 34 }, rt = { winter: [4, 9], spring: [10, 22], summer: [20, 40], autumn: [14, 28] }, it = {
  winter: [],
  spring: ["#b48ad8", "#f2d24a", "#fbf6fb", "#e86a9a", "#8a9ae8"],
  summer: ["#f2c42a", "#e8503a", "#7a8ae0", "#ffffff", "#f08a3a", "#e85a9a"],
  autumn: ["#d9a42a", "#8a6ac8", "#e8c44a"]
}, nn = ["#d9542a", "#e8962a", "#b8362a", "#c9a22a", "#a8462a"], me = (n, s) => `rotate(${n.toFixed(2)}) translate(0 ${-s})`, ot = v.memo(function({ soil0: s, soil1: t, plants: a, dark: r = !1 }) {
  const l = Xe(7), o = [], i = [];
  for (let m = 0; m < 12; m++) {
    const p = $e(m), g = m * 30;
    o.push(/* @__PURE__ */ e.jsx("path", { d: fe(s, t, g, g + 30), fill: r && p === "winter" ? "#a9bac4" : st[p] }, `soil${m}`));
    for (let u = 0; u < at[p]; u++) {
      const y = g + l() * 30, [w, $] = rt[p], L = w + l() * ($ - w), G = (l() - 0.5) * L * 0.5, b = 0.9 + l() * 0.9, C = en[p][Math.floor(l() * en[p].length)];
      o.push(
        /* @__PURE__ */ e.jsx("g", { transform: me(y, t - 1), children: /* @__PURE__ */ e.jsx(
          "path",
          {
            className: "sway",
            style: { animationDelay: `${(-l() * 4).toFixed(2)}s`, animationDuration: `${(3 + l() * 2.5).toFixed(2)}s` },
            d: `M${-b},0 Q${G * 0.3 - b * 0.4},${-L * 0.55} ${G},${-L} Q${G * 0.3 + b * 0.4},${-L * 0.55} ${b},0Z`,
            fill: C
          }
        ) }, `g${m}-${u}`)
      );
    }
    const k = it[p], f = p === "summer" ? 7 : p === "spring" ? 6 : p === "autumn" ? 4 : 0;
    for (let u = 0; u < f; u++) {
      const y = g + 2 + l() * 26, w = (p === "summer" ? 24 : 14) + l() * 16, $ = k[Math.floor(l() * k.length)], L = p === "summer" && l() < 0.18, G = L ? 4.4 : 2.4 + l() * 1.2;
      i.push(
        /* @__PURE__ */ e.jsx("g", { transform: me(y, t - 1), children: /* @__PURE__ */ e.jsxs("g", { className: "sway", style: { animationDelay: `${(-l() * 4).toFixed(2)}s` }, children: [
          /* @__PURE__ */ e.jsx("path", { d: `M0,0 Q${(l() - 0.5) * 6},${-w / 2} 0,${-w}`, stroke: "#4a8a3a", strokeWidth: 1, fill: "none" }),
          /* @__PURE__ */ e.jsx("ellipse", { cx: 2.5, cy: -w * 0.45, rx: 2.6, ry: 1.1, fill: "#5a9a3a", transform: `rotate(-30 2.5 ${-w * 0.45})` }),
          [0, 72, 144, 216, 288].map((b) => /* @__PURE__ */ e.jsx("ellipse", { cx: 0, cy: -w - G * 0.75, rx: G * 0.55, ry: G * 0.85, fill: L ? "#f2c42a" : $, transform: `rotate(${b} 0 ${-w})` }, b)),
          /* @__PURE__ */ e.jsx("circle", { cy: -w, r: G * 0.45, fill: L ? "#6a3a1a" : "#f6d24a" })
        ] }) }, `f${m}-${u}`)
      );
    }
    if (r && (p === "summer" || m === 8))
      for (let u = 0; u < 7; u++) {
        const y = g + l() * 30, w = t + 10 + l() * 50;
        i.push(
          /* @__PURE__ */ e.jsx("g", { transform: me(y, w), children: /* @__PURE__ */ e.jsx("circle", { className: "firefly", style: { animationDelay: `${(-l() * 4).toFixed(2)}s`, animationDuration: `${(2.5 + l() * 2.5).toFixed(2)}s` }, r: 1.6, fill: "#f6e27a" }) }, `ff${m}-${u}`)
        );
      }
    if (p === "autumn")
      for (let u = 0; u < 9; u++) {
        const y = g + l() * 30, w = l() * 360, $ = nn[Math.floor(l() * nn.length)];
        i.push(
          /* @__PURE__ */ e.jsxs("g", { transform: `${me(y, t - 2 + l() * 6)} rotate(${w.toFixed(0)})`, children: [
            /* @__PURE__ */ e.jsx("path", { d: "M0,-3.5 C2.5,-2 2.5,2 0,3.5 C-2.5,2 -2.5,-2 0,-3.5Z", fill: $ }),
            /* @__PURE__ */ e.jsx("path", { d: "M0,-3.5 L0,3.5", stroke: "#00000033", strokeWidth: 0.4 })
          ] }, `l${m}-${u}`)
        );
      }
    if (p === "winter") {
      for (let u = 0; u < 2; u++) {
        const y = g + 6 + u * 14 + l() * 6, w = 18 + l() * 12;
        i.push(
          /* @__PURE__ */ e.jsxs("g", { transform: me(y, t - 1), children: [
            /* @__PURE__ */ e.jsx("rect", { x: -1, y: -3, width: 2, height: 3, fill: "#5a3a22" }),
            [0, 1, 2].map(($) => {
              const L = -3 - $ * (w / 3.4), G = (3 - $) * 3 + 1;
              return /* @__PURE__ */ e.jsxs("g", { children: [
                /* @__PURE__ */ e.jsx("path", { d: `M${-G},${L} L0,${L - w / 2.4} L${G},${L}Z`, fill: "#2f5a42" }),
                /* @__PURE__ */ e.jsx("path", { d: `M${-G * 0.6},${L - w / 6} L0,${L - w / 2.4} L${G * 0.6},${L - w / 6}`, fill: "#f6fafc", opacity: 0.9 })
              ] }, $);
            })
          ] }, `p${m}-${u}`)
        );
      }
      for (let u = 0; u < 10; u++) {
        const y = g + l() * 30, w = t + 8 + l() * 50;
        i.push(
          /* @__PURE__ */ e.jsx("g", { transform: me(y, w), children: /* @__PURE__ */ e.jsx("circle", { className: "snow", style: { animationDelay: `${(-l() * 6).toFixed(2)}s` }, r: 0.9 + l() * 1.3, fill: "#ffffff", stroke: "#c9d6dd", strokeWidth: 0.3 }) }, `s${m}-${u}`)
        );
      }
    }
  }
  const c = Xe(42), h = a.map((m) => {
    const p = m.angle + (c() - 0.5) * 8, g = 30 + c() * 18, k = (c() - 0.5) * 8;
    return /* @__PURE__ */ e.jsx("g", { transform: me(p, t - 1), children: /* @__PURE__ */ e.jsxs("g", { className: "sway slow", style: { animationDelay: `${(-c() * 5).toFixed(2)}s` }, children: [
      /* @__PURE__ */ e.jsx("path", { d: `M0,0 Q${k},${-g / 2} ${k * 0.6},${-g}`, stroke: m.leaf, strokeWidth: 1.6, fill: "none" }),
      /* @__PURE__ */ e.jsx("path", { d: `M0,${-g * 0.35} C5,${-g * 0.42} 9,${-g * 0.55} 10,${-g * 0.62} C5,${-g * 0.6} 2,${-g * 0.5} 0,${-g * 0.35}Z`, fill: m.leaf }),
      /* @__PURE__ */ e.jsx("path", { d: `M0,${-g * 0.55} C-5,${-g * 0.62} -9,${-g * 0.75} -10,${-g * 0.82} C-5,${-g * 0.8} -2,${-g * 0.7} 0,${-g * 0.55}Z`, fill: m.leaf }),
      /* @__PURE__ */ e.jsx("circle", { cx: k * 0.6, cy: -g - 3, r: 4.6, fill: m.fruit, stroke: "#a8843c", strokeWidth: 0.7 }),
      /* @__PURE__ */ e.jsx("circle", { cx: k * 0.6 - 1.4, cy: -g - 4.4, r: 1.2, fill: "#fff", opacity: 0.6 })
    ] }) }, `plant-${m.id}`);
  });
  return /* @__PURE__ */ e.jsxs("g", { className: "flora", pointerEvents: "none", children: [
    o,
    h,
    i
  ] });
}), N = {
  center: 92,
  yrIn: 98,
  yrOut: 148,
  impIn: 150,
  impOut: 262,
  locIn: 264,
  locOut: 398,
  monthIn: 400,
  monthOut: 430,
  soil0: 430,
  soil1: 446
}, lt = {
  light: {
    band: {
      winter: ["#e3ebef", "#edf2f4"],
      spring: ["#e2eed3", "#eef4e4"],
      summer: ["#f5e6b8", "#f8efd2"],
      autumn: ["#f1d6b8", "#f6e5d2"]
    },
    month: { winter: "#b9ccd6", spring: "#b5d29a", summer: "#ecc96a", autumn: "#e0a46e" },
    year: "#f1ede2",
    base: "#fbf6ea",
    divider: "#7a5a2a",
    wedge: "#fffdf6",
    wedgeOpacity: 0.35,
    disk: "center-disk"
  },
  dark: {
    band: {
      winter: ["#1d272e", "#222c32"],
      spring: ["#1e2a1b", "#243021"],
      summer: ["#30281a", "#372f20"],
      autumn: ["#33231b", "#3a2a21"]
    },
    month: { winter: "#46606e", spring: "#4c6b38", summer: "#8a6a26", autumn: "#8a4e2c" },
    year: "#211e19",
    base: "#1c1914",
    divider: "#e8d4a8",
    wedge: "#fff4d6",
    wedgeOpacity: 0.07,
    disk: "center-disk-dark"
  }
};
function ct() {
  const n = pe.filter((r) => r.origin === "local"), s = pe.filter((r) => r.origin === "import"), t = pe.filter((r) => r.origin === "yearround"), a = t.map((r, l) => {
    const o = l * 360 / t.length + 45, [i, c] = oe((N.yrIn + N.yrOut) / 2, o);
    return { item: r, anchor: o, run: [], main: !0, x: i, y: c, r: 13, angle: o };
  });
  return [
    ...Ye(n, [288, 327, 366], 17),
    ...Ye(s, [174, 210, 245], 16),
    ...a
  ];
}
function tn(n, s, t, a) {
  const { status: r } = we(n, s);
  return !t.length || t.includes(s) ? r : bn(n).some((o) => o !== t && o.includes(s)) ? "off" : a ? r : "off";
}
function sn({ r: n }) {
  const s = n * 0.78, t = -n * 0.78;
  return /* @__PURE__ */ e.jsxs("g", { className: "sale-tag", transform: `translate(${s} ${t})`, children: [
    /* @__PURE__ */ e.jsx("circle", { r: 5.2, fill: "#c8384a", stroke: "url(#rim-gold)", strokeWidth: 1.4 }),
    /* @__PURE__ */ e.jsx("text", { y: 2.4, textAnchor: "middle", fontSize: 6.5, fontWeight: 700, fill: "#fff", children: "%" })
  ] });
}
function ut({ month: n, rot: s, visible: t, focusId: a, onHover: r, onMove: l, onLeave: o, onPick: i, onMonth: c, dark: h }) {
  var G;
  const m = v.useMemo(ct, []), p = lt[h ? "dark" : "light"], g = te(), k = _e(), f = v.useMemo(() => {
    const b = /* @__PURE__ */ new Set();
    if (k.status === "ready")
      for (const [C, B] of k.byItem) B.some((T) => He(T)) && b.add(C);
    return b;
  }, [k]), u = v.useMemo(
    () => m.filter((b) => b.item.origin === "local").map((b, C) => ({ id: `${b.item.id}-${C}`, angle: b.anchor, fruit: b.item.colors.main, leaf: b.item.colors.leaf ?? "#4a8a3a" })),
    [m]
  ), y = ((G = m.find((b) => b.item.id === a)) == null ? void 0 : G.item) ?? null, w = v.useMemo(() => {
    let b = 0, C = 0;
    for (const B of pe) {
      const T = we(B, n).status;
      T !== "peak" && T !== "season" || (B.origin === "import" ? C++ : B.origin === "local" && b++);
    }
    return { local: b, imp: C };
  }, [n]), $ = v.useMemo(() => {
    const b = [];
    for (let C = 0; C < 12; C++) {
      const B = $e(C), T = C * 30, I = T + 30;
      b.push(
        /* @__PURE__ */ e.jsx("path", { d: fe(N.locIn, N.locOut, T, I), fill: p.band[B][0] }, `loc${C}`),
        /* @__PURE__ */ e.jsx("path", { d: fe(N.impIn, N.impOut, T, I), fill: p.band[B][1] }, `imp${C}`),
        /* @__PURE__ */ e.jsx("path", { d: fe(N.yrIn, N.yrOut, T, I), fill: p.year }, `yr${C}`)
      );
      const [Y, F] = oe(N.yrIn, T), [O, Z] = oe(N.monthOut, T);
      b.push(/* @__PURE__ */ e.jsx("line", { x1: Y, y1: F, x2: O, y2: Z, stroke: p.divider, strokeOpacity: h ? 0.08 : 0.14, strokeWidth: 1 }, `div${C}`));
    }
    return b;
  }, [p, h]), L = (b) => $e(b) === "winter";
  return /* @__PURE__ */ e.jsxs("svg", { className: "wheel", viewBox: "-540 -540 1080 1080", role: "img", "aria-label": g.t.wheelLabel(g.months[n]), children: [
    /* @__PURE__ */ e.jsxs("g", { transform: `rotate(${s})`, children: [
      /* @__PURE__ */ e.jsx("circle", { r: N.monthOut, fill: p.base, filter: "url(#soft-shadow)" }),
      $,
      /* @__PURE__ */ e.jsx("circle", { r: N.locIn - 1, fill: "none", stroke: "#a8843c", strokeOpacity: 0.35, strokeWidth: 1.2 }),
      /* @__PURE__ */ e.jsx("circle", { r: N.impIn - 1, fill: "none", stroke: "#a8843c", strokeOpacity: 0.35, strokeWidth: 1.2 }),
      /* @__PURE__ */ e.jsx("circle", { r: N.locOut + 1, fill: "none", stroke: "#a8843c", strokeOpacity: 0.5, strokeWidth: 1.5 }),
      Array.from({ length: 12 }, (b, C) => {
        const [B, T] = oe((N.monthIn + N.monthOut) / 2, C * 30 + 15);
        return /* @__PURE__ */ e.jsxs("g", { className: "month-seg", onClick: () => c(C), children: [
          /* @__PURE__ */ e.jsx(
            "path",
            {
              d: fe(N.monthIn, N.monthOut, C * 30 + 0.4, C * 30 + 29.6),
              fill: p.month[$e(C)],
              opacity: C === n ? 1 : 0.7
            }
          ),
          /* @__PURE__ */ e.jsx(
            "text",
            {
              x: B,
              y: T,
              transform: `rotate(${-s} ${B} ${T})`,
              className: `month-label${C === n ? " current" : ""}${L(C) ? " cool" : ""}`,
              textAnchor: "middle",
              dominantBaseline: "central",
              children: g.mon[C].toUpperCase()
            }
          )
        ] }, `m${C}`);
      }),
      /* @__PURE__ */ e.jsx(ot, { soil0: N.soil0, soil1: N.soil1, plants: u, dark: h }),
      y && y.sources.map((b, C) => {
        const [B, T] = y.origin === "local" ? [N.locIn, N.locOut] : y.origin === "import" ? [N.impIn, N.impOut] : [N.yrIn, N.yrOut];
        return [
          [b.storage ?? [], 0.12],
          [b.months, 0.22],
          [b.peak ?? [], 0.3]
        ].flatMap(
          ([Y, F], O) => Qe(Y).map(([Z, E]) => /* @__PURE__ */ e.jsx(
            "path",
            {
              d: fe(B + 2, T - 2, Z * 30 + 1, Z * 30 + E * 30 - 1),
              fill: y.colors.main,
              opacity: F,
              pointerEvents: "none"
            },
            `arc${C}-${O}-${Z}`
          ))
        );
      })
    ] }),
    /* @__PURE__ */ e.jsx("path", { d: fe(N.yrIn, N.monthOut, -15, 15), fill: p.wedge, opacity: p.wedgeOpacity, stroke: "#a8843c", strokeOpacity: 0.55, strokeWidth: 1.2, pointerEvents: "none" }),
    /* @__PURE__ */ e.jsx("path", { d: "M0,-394 l-7,-11 l14,0Z", fill: "#a8843c", pointerEvents: "none" }),
    /* @__PURE__ */ e.jsxs("g", { transform: `rotate(${s})`, children: [
      m.map(({ item: b, x: C, y: B, r: T, run: I, main: Y }, F) => {
        if (!t.has(b.id)) return null;
        const O = tn(b, n, I, Y), Z = b.id === a;
        return /* @__PURE__ */ e.jsxs(
          "g",
          {
            transform: `translate(${C.toFixed(2)} ${B.toFixed(2)}) rotate(${-s})`,
            className: `pin${Z ? " active" : ""}`,
            tabIndex: 0,
            role: "button",
            "aria-label": `${g.item(b).name}: ${g.t.status[O]}`,
            onMouseEnter: (E) => r(b, E),
            onMouseMove: l,
            onMouseLeave: o,
            onFocus: () => r(b, null),
            onBlur: o,
            onClick: () => i(b),
            onKeyDown: (E) => {
              (E.key === "Enter" || E.key === " ") && (E.preventDefault(), i(b));
            },
            children: [
              /* @__PURE__ */ e.jsx("circle", { className: "pin-hit", r: T + 2, fill: "none", pointerEvents: "all" }),
              /* @__PURE__ */ e.jsxs("g", { className: "pin-inner", pointerEvents: "none", children: [
                /* @__PURE__ */ e.jsx(Ge, { item: b, r: T, status: O }),
                f.has(b.id) && /* @__PURE__ */ e.jsx(sn, { r: T })
              ] })
            ]
          },
          `${b.id}-${F}`
        );
      }),
      m.filter((b) => b.item.id === a && t.has(b.item.id)).map((b, C) => /* @__PURE__ */ e.jsx("g", { transform: `translate(${b.x.toFixed(2)} ${b.y.toFixed(2)}) rotate(${-s})`, className: "pin-overlay", pointerEvents: "none", children: /* @__PURE__ */ e.jsxs("g", { className: "pin-inner", children: [
        /* @__PURE__ */ e.jsx(Ge, { item: b.item, r: b.r, status: tn(b.item, n, b.run, b.main) }),
        f.has(b.item.id) && /* @__PURE__ */ e.jsx(sn, { r: b.r })
      ] }) }, `focus-${C}`))
    ] }),
    /* @__PURE__ */ e.jsxs("g", { pointerEvents: "none", children: [
      /* @__PURE__ */ e.jsx("circle", { r: N.center, fill: `url(#${p.disk})`, stroke: "url(#rim-gold)", strokeWidth: 5, filter: "url(#pin-shadow)" }),
      /* @__PURE__ */ e.jsx("circle", { r: N.center - 9, fill: "none", stroke: "#a8843c", strokeOpacity: 0.4, strokeWidth: 0.8 }),
      /* @__PURE__ */ e.jsx("text", { y: -22, className: "center-kicker", textAnchor: "middle", children: g.t.kicker }),
      /* @__PURE__ */ e.jsx("text", { y: 12, className: "center-month", textAnchor: "middle", children: g.months[n] }),
      /* @__PURE__ */ e.jsx("text", { y: 38, className: "center-counts", textAnchor: "middle", children: g.t.counts(w.local, w.imp) })
    ] })
  ] });
}
const wn = Object.fromEntries(
  hn.filter((n) => n.tracker).map((n) => [n.tracker, { name: n.name, color: n.color ?? "#a8843c" }])
), Ke = (n) => {
  var s;
  return ((s = wn[n]) == null ? void 0 : s.name) ?? n;
}, Re = (n) => {
  var s;
  return ((s = wn[n]) == null ? void 0 : s.color) ?? "#a8843c";
};
function vn() {
  const { lang: n } = te(), s = new Intl.DateTimeFormat(n === "de" ? "de-DE" : "en-CA", { day: "numeric", month: "short" });
  return (t) => s.format(/* @__PURE__ */ new Date(`${t}T12:00:00`));
}
function dt({ rows: n, per: s }) {
  const t = vn(), a = n.map((u) => ({ r: u, c: ue(u) })).filter((u) => u.c && u.c.per === s).map((u) => ({ store: u.r.store, t: Date.parse(u.r.observed_on), cents: u.c.cents, day: u.r.observed_on })).sort((u, y) => u.t - y.t);
  if (a.length < 2) return null;
  const r = 320, l = 120, o = { l: 40, r: 10, t: 10, b: 22 }, i = a[0].t, c = Math.max(a[a.length - 1].t, i + 7 * 864e5), h = Math.min(...a.map((u) => u.cents)), m = Math.max(...a.map((u) => u.cents)), p = Math.max(m - h, 20), g = (u) => o.l + (u - i) / (c - i) * (r - o.l - o.r), k = (u) => o.t + (1 - (u - h + p * 0.1) / (p * 1.2)) * (l - o.t - o.b), f = [...new Set(a.map((u) => u.store))];
  return /* @__PURE__ */ e.jsxs("svg", { className: "deal-chart", viewBox: `0 0 ${r} ${l}`, role: "img", "aria-label": "price history", children: [
    /* @__PURE__ */ e.jsx("line", { x1: o.l, x2: r - o.r, y1: l - o.b, y2: l - o.b, className: "axis" }),
    /* @__PURE__ */ e.jsx("text", { x: o.l - 6, y: k(m) + 4, className: "tick", textAnchor: "end", children: Ae(m) }),
    m !== h && /* @__PURE__ */ e.jsx("text", { x: o.l - 6, y: k(h) + 4, className: "tick", textAnchor: "end", children: Ae(h) }),
    /* @__PURE__ */ e.jsx("text", { x: o.l, y: l - 6, className: "tick", children: t(a[0].day) }),
    /* @__PURE__ */ e.jsx("text", { x: r - o.r, y: l - 6, className: "tick", textAnchor: "end", children: t(a[a.length - 1].day) }),
    f.map((u) => {
      const y = a.filter((w) => w.store === u);
      return /* @__PURE__ */ e.jsxs("g", { children: [
        y.length > 1 && /* @__PURE__ */ e.jsx(
          "polyline",
          {
            points: y.map((w) => `${g(w.t)},${k(w.cents)}`).join(" "),
            fill: "none",
            stroke: Re(u),
            strokeWidth: 1.5,
            strokeOpacity: 0.7
          }
        ),
        y.map((w, $) => /* @__PURE__ */ e.jsx("circle", { cx: g(w.t), cy: k(w.cents), r: 3.2, fill: Re(u), stroke: "var(--paper-2)", strokeWidth: 1, children: /* @__PURE__ */ e.jsx("title", { children: `${Ke(u)} · ${t(w.day)} · ${Ae(w.cents)}/${s}` }) }, $))
      ] }, u);
    })
  ] });
}
function ht({ item: n }) {
  var k;
  const s = _e(), { t } = te(), a = vn();
  if (s.status === "loading") return /* @__PURE__ */ e.jsx("p", { className: "fine", children: t.deals.loading });
  if (s.status === "error") return /* @__PURE__ */ e.jsx("p", { className: "fine", children: t.deals.error });
  const r = s.byItem.get(n.id) ?? [], l = r.filter((f) => He(f)), o = /* @__PURE__ */ new Set(), i = l.filter((f) => {
    const u = `${f.store}|${f.name}|${f.price_cents}`;
    return o.has(u) ? !1 : (o.add(u), !0);
  }), c = r.map((f) => {
    var u;
    return (u = ue(f)) == null ? void 0 : u.per;
  }).filter(Boolean), h = c.filter((f) => f === "lb").length >= c.filter((f) => f === "ea").length ? "lb" : "ea", m = r.filter((f) => {
    var u;
    return ((u = ue(f)) == null ? void 0 : u.per) === h;
  }), p = m.reduce(
    (f, u) => !f || ue(u).cents < ue(f).cents ? u : f,
    null
  ), g = r.reduce((f, u) => u.observed_on < f ? u.observed_on : f, ((k = r[0]) == null ? void 0 : k.observed_on) ?? "");
  return /* @__PURE__ */ e.jsxs("div", { className: "deals", children: [
    i.length === 0 ? /* @__PURE__ */ e.jsx("p", { className: "fine", children: t.deals.none }) : /* @__PURE__ */ e.jsx("ul", { className: "deal-list", children: i.map((f) => /* @__PURE__ */ e.jsxs("li", { children: [
      /* @__PURE__ */ e.jsxs("span", { className: "deal-store", children: [
        /* @__PURE__ */ e.jsx("i", { style: { background: Re(f.store) } }),
        Ke(f.store)
      ] }),
      /* @__PURE__ */ e.jsx("span", { className: "deal-price", children: mn(f) }),
      /* @__PURE__ */ e.jsxs("span", { className: "deal-line", children: [
        f.name,
        f.valid_to && ` · ${t.deals.until(a(f.valid_to))}`
      ] })
    ] }, `${f.store}|${f.name}|${f.price_cents}`)) }),
    i.some((f) => !ue(f)) && /* @__PURE__ */ e.jsx("p", { className: "fine", children: t.deals.unitNote }),
    r.length > 0 && /* @__PURE__ */ e.jsxs("div", { className: "deal-history", children: [
      /* @__PURE__ */ e.jsx("h4", { children: t.deals.history }),
      /* @__PURE__ */ e.jsx(dt, { rows: r, per: h }),
      /* @__PURE__ */ e.jsxs("p", { className: "fine", children: [
        t.deals.since(r.length, a(g)),
        p && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          " · ",
          t.deals.lowest(`${Ae(ue(p).cents)}/${h}`, Ke(p.store), a(p.observed_on))
        ] })
      ] }),
      m.length < 2 && /* @__PURE__ */ e.jsx("p", { className: "fine", children: t.deals.building })
    ] })
  ] });
}
function mt({ onPick: n, items: s }) {
  const t = _e(), a = te();
  if (t.status !== "ready") return /* @__PURE__ */ e.jsx("p", { className: "fine", children: t.status === "loading" ? a.t.deals.loading : a.t.deals.error });
  const r = s.map((l) => {
    const o = (t.byItem.get(l.id) ?? []).filter((c) => He(c));
    if (!o.length) return null;
    const i = [...o].sort((c, h) => {
      var m, p;
      return (((m = ue(c)) == null ? void 0 : m.cents) ?? 1e9) - (((p = ue(h)) == null ? void 0 : p.cents) ?? 1e9);
    })[0];
    return { p: l, best: i };
  }).filter(Boolean);
  return r.length ? /* @__PURE__ */ e.jsx("div", { className: "chips", children: r.map(({ p: l, best: o }) => /* @__PURE__ */ e.jsxs("button", { className: "chip deal-chip", onClick: () => n(l), children: [
    /* @__PURE__ */ e.jsx(ze, { item: l, size: 26 }),
    a.item(l).name,
    /* @__PURE__ */ e.jsxs("span", { className: "chip-price", children: [
      mn(o),
      " · ",
      Ke(o.store)
    ] })
  ] }, l.id)) }) : /* @__PURE__ */ e.jsx("p", { className: "fine", children: a.t.deals.noneThisWeek });
}
const jn = {
  maple: { fdcId: 169661, usda: "Syrups, maple", standIn: !1, per100g: { kcal: 260, carbs: 67.04, sugars: 60.46, fibre: 0, protein: 0.04, fat: 0.06, vitC: 0, vitA: 0, vitK: 0, folate: 0, vitB6: 2e-3, potassium: 212, iron: 0.11, calcium: 102, magnesium: 21 } },
  rhubarb: { fdcId: 167758, usda: "Rhubarb, raw", standIn: !1, per100g: { kcal: 21, carbs: 4.54, sugars: 1.1, fibre: 1.8, protein: 0.9, fat: 0.2, vitC: 8, vitA: 5, vitK: 29.3, folate: 7, vitB6: 0.024, potassium: 288, iron: 0.22, calcium: 86, magnesium: 12 } },
  fiddleheads: { fdcId: 169405, usda: "Fiddlehead ferns, raw", standIn: !1, per100g: { kcal: 34, carbs: 5.54, protein: 4.55, fat: 0.4, vitC: 26.6, vitA: 181, potassium: 370, iron: 1.31, calcium: 32, magnesium: 34 } },
  asparagus: { fdcId: 168389, usda: "Asparagus, raw", standIn: !1, per100g: { kcal: 20, carbs: 3.88, sugars: 1.88, fibre: 2.1, protein: 2.2, fat: 0.12, vitC: 5.6, vitA: 38, vitK: 41.6, folate: 52, vitB6: 0.091, potassium: 202, iron: 2.14, calcium: 24, magnesium: 14 } },
  strawberries: { fdcId: 167762, usda: "Strawberries, raw", standIn: !1, per100g: { kcal: 32, carbs: 7.68, sugars: 4.89, fibre: 2, protein: 0.67, fat: 0.3, vitC: 58.8, vitA: 1, vitK: 2.2, folate: 24, vitB6: 0.047, potassium: 153, iron: 0.41, calcium: 16, magnesium: 13 } },
  peas: { fdcId: 170419, usda: "Peas, green, raw", standIn: !1, per100g: { kcal: 81, carbs: 14.45, sugars: 5.67, fibre: 5.7, protein: 5.42, fat: 0.4, vitC: 40, vitA: 38, vitK: 24.8, folate: 65, vitB6: 0.169, potassium: 244, iron: 1.47, calcium: 25, magnesium: 33 } },
  lettuce: { fdcId: 169249, usda: "Lettuce, green leaf, raw", standIn: !1, per100g: { kcal: 15, carbs: 2.87, sugars: 0.78, fibre: 1.3, protein: 1.36, fat: 0.15, vitC: 9.2, vitA: 370, vitK: 126.3, folate: 38, vitB6: 0.09, potassium: 194, iron: 0.86, calcium: 36, magnesium: 13 } },
  cherries: { fdcId: 171719, usda: "Cherries, sweet, raw", standIn: !1, per100g: { kcal: 63, carbs: 16.01, sugars: 12.82, fibre: 2.1, protein: 1.06, fat: 0.2, vitC: 7, vitA: 3, vitK: 2.1, folate: 4, vitB6: 0.049, potassium: 222, iron: 0.36, calcium: 13, magnesium: 11 } },
  raspberries: { fdcId: 167755, usda: "Raspberries, raw", standIn: !1, per100g: { kcal: 52, carbs: 11.94, sugars: 4.42, fibre: 6.5, protein: 1.2, fat: 0.65, vitC: 26.2, vitA: 2, vitK: 7.8, folate: 21, vitB6: 0.055, potassium: 151, iron: 0.69, calcium: 25, magnesium: 22 } },
  blueberries: { fdcId: 171711, usda: "Blueberries, raw", standIn: !1, per100g: { kcal: 57, carbs: 14.49, sugars: 9.96, fibre: 2.4, protein: 0.74, fat: 0.33, vitC: 9.7, vitA: 3, vitK: 19.3, folate: 6, vitB6: 0.052, potassium: 77, iron: 0.28, calcium: 6, magnesium: 6 } },
  corn: { fdcId: 169998, usda: "Corn, sweet, yellow, raw", standIn: !1, per100g: { kcal: 86, carbs: 18.7, sugars: 6.26, fibre: 2, protein: 3.27, fat: 1.35, vitC: 6.8, vitA: 9, vitK: 0.3, folate: 42, vitB6: 0.093, potassium: 270, iron: 0.52, calcium: 2, magnesium: 37 } },
  zucchini: { fdcId: 169291, usda: "Squash, summer, zucchini, includes skin, raw", standIn: !1, per100g: { kcal: 17, carbs: 3.11, sugars: 2.5, fibre: 1, protein: 1.21, fat: 0.32, vitC: 17.9, vitA: 10, vitK: 4.3, folate: 24, vitB6: 0.163, potassium: 261, iron: 0.37, calcium: 16, magnesium: 18 } },
  tomatoes: { fdcId: 170457, usda: "Tomatoes, red, ripe, raw, year round average", standIn: !1, per100g: { kcal: 18, carbs: 3.89, sugars: 2.63, fibre: 1.2, protein: 0.88, fat: 0.2, vitC: 13.7, vitA: 42, vitK: 7.9, folate: 15, vitB6: 0.08, potassium: 237, iron: 0.27, calcium: 10, magnesium: 11 } },
  peaches: { fdcId: 169928, usda: "Peaches, yellow, raw", standIn: !1, per100g: { kcal: 39, carbs: 9.54, sugars: 8.39, fibre: 1.5, protein: 0.91, fat: 0.25, vitC: 6.6, vitA: 16, vitK: 2.6, folate: 4, vitB6: 0.025, potassium: 190, iron: 0.25, calcium: 6, magnesium: 9 } },
  plums: { fdcId: 169949, usda: "Plums, raw", standIn: !1, per100g: { kcal: 46, carbs: 11.42, sugars: 9.92, fibre: 1.4, protein: 0.7, fat: 0.28, vitC: 9.5, vitA: 17, vitK: 6.4, folate: 5, vitB6: 0.029, potassium: 157, iron: 0.17, calcium: 6, magnesium: 7 } },
  pears: { fdcId: 169118, usda: "Pears, raw", standIn: !1, per100g: { kcal: 57, carbs: 15.23, sugars: 9.75, fibre: 3.1, protein: 0.36, fat: 0.14, vitC: 4.3, vitA: 1, vitK: 4.4, folate: 7, vitB6: 0.029, potassium: 116, iron: 0.18, calcium: 9, magnesium: 7 } },
  apples: { fdcId: 171688, usda: "Apples, raw, with skin", standIn: !1, per100g: { kcal: 52, carbs: 13.81, sugars: 10.39, fibre: 2.4, protein: 0.26, fat: 0.17, vitC: 4.6, vitA: 3, vitK: 2.2, folate: 3, vitB6: 0.041, potassium: 107, iron: 0.12, calcium: 6, magnesium: 5 } },
  grapes: { fdcId: 174682, usda: "Grapes, american type (slip skin), raw", standIn: !1, per100g: { kcal: 67, carbs: 17.15, sugars: 16.25, fibre: 0.9, protein: 0.63, fat: 0.35, vitC: 4, vitA: 5, vitK: 14.6, folate: 4, vitB6: 0.11, potassium: 191, iron: 0.29, calcium: 14, magnesium: 5 } },
  garlic: { fdcId: 169230, usda: "Garlic, raw", standIn: !1, per100g: { kcal: 149, carbs: 33.06, sugars: 1, fibre: 2.1, protein: 6.36, fat: 0.5, vitC: 31.2, vitA: 0, vitK: 1.7, folate: 3, vitB6: 1.235, potassium: 401, iron: 1.7, calcium: 181, magnesium: 25 } },
  broccoli: { fdcId: 170379, usda: "Broccoli, raw", standIn: !1, per100g: { kcal: 34, carbs: 6.64, sugars: 1.7, fibre: 2.6, protein: 2.82, fat: 0.37, vitC: 89.2, vitA: 31, vitK: 101.6, folate: 63, vitB6: 0.175, potassium: 316, iron: 0.73, calcium: 47, magnesium: 21 } },
  cauliflower: { fdcId: 169986, usda: "Cauliflower, raw", standIn: !1, per100g: { kcal: 25, carbs: 4.97, sugars: 1.91, fibre: 2, protein: 1.92, fat: 0.28, vitC: 48.2, vitA: 0, vitK: 15.5, folate: 57, vitB6: 0.184, potassium: 299, iron: 0.42, calcium: 22, magnesium: 15 } },
  kale: { fdcId: 168421, usda: "Kale, raw", standIn: !1, per100g: { kcal: 35, carbs: 4.42, sugars: 0.99, fibre: 4.1, protein: 2.92, fat: 1.49, vitC: 93.4, vitA: 241, vitK: 389.6, folate: 62, vitB6: 0.147, potassium: 348, iron: 1.6, calcium: 254, magnesium: 33 } },
  carrots: { fdcId: 170393, usda: "Carrots, raw", standIn: !1, per100g: { kcal: 41, carbs: 9.58, sugars: 4.74, fibre: 2.8, protein: 0.93, fat: 0.24, vitC: 5.9, vitA: 835, vitK: 13.2, folate: 19, vitB6: 0.138, potassium: 320, iron: 0.3, calcium: 33, magnesium: 12 } },
  beets: { fdcId: 169145, usda: "Beets, raw", standIn: !1, per100g: { kcal: 43, carbs: 9.56, sugars: 6.76, fibre: 2.8, protein: 1.61, fat: 0.17, vitC: 4.9, vitA: 2, vitK: 0.2, folate: 109, vitB6: 0.067, potassium: 325, iron: 0.8, calcium: 16, magnesium: 23 } },
  potatoes: { fdcId: 170026, usda: "Potatoes, flesh and skin, raw", standIn: !1, per100g: { kcal: 77, carbs: 17.49, sugars: 0.82, fibre: 2.1, protein: 2.05, fat: 0.09, vitC: 19.7, vitA: 0, vitK: 2, folate: 15, vitB6: 0.298, potassium: 425, iron: 0.81, calcium: 12, magnesium: 23 } },
  onions: { fdcId: 17e4, usda: "Onions, raw", standIn: !1, per100g: { kcal: 40, carbs: 9.34, sugars: 4.24, fibre: 1.7, protein: 1.1, fat: 0.1, vitC: 7.4, vitA: 0, vitK: 0.4, folate: 19, vitB6: 0.12, potassium: 146, iron: 0.21, calcium: 23, magnesium: 10 } },
  leeks: { fdcId: 169246, usda: "Leeks, (bulb and lower leaf-portion), raw", standIn: !1, per100g: { kcal: 61, carbs: 14.15, sugars: 3.9, fibre: 1.8, protein: 1.5, fat: 0.3, vitC: 12, vitA: 83, vitK: 47, folate: 64, vitB6: 0.233, potassium: 180, iron: 2.1, calcium: 59, magnesium: 28 } },
  sweetpotato: { fdcId: 168482, usda: "Sweet potato, raw, unprepared", standIn: !1, per100g: { kcal: 86, carbs: 20.12, sugars: 4.18, fibre: 3, protein: 1.57, fat: 0.05, vitC: 2.4, vitA: 709, vitK: 1.8, folate: 11, vitB6: 0.209, potassium: 337, iron: 0.61, calcium: 30, magnesium: 25 } },
  pumpkin: { fdcId: 168448, usda: "Pumpkin, raw", standIn: !1, per100g: { kcal: 26, carbs: 6.5, sugars: 2.76, fibre: 0.5, protein: 1, fat: 0.1, vitC: 9, vitA: 426, vitK: 1.1, folate: 16, vitB6: 0.061, potassium: 340, iron: 0.8, calcium: 21, magnesium: 12 } },
  squash: { fdcId: 169295, usda: "Squash, winter, butternut, raw", standIn: !1, per100g: { kcal: 45, carbs: 11.69, sugars: 2.2, fibre: 2, protein: 1, fat: 0.1, vitC: 21, vitA: 532, vitK: 1.1, folate: 27, vitB6: 0.154, potassium: 352, iron: 0.7, calcium: 48, magnesium: 34 } },
  brussels: { fdcId: 170383, usda: "Brussels sprouts, raw", standIn: !1, per100g: { kcal: 43, carbs: 8.95, sugars: 2.2, fibre: 3.8, protein: 3.38, fat: 0.3, vitC: 85, vitA: 38, vitK: 177, folate: 61, vitB6: 0.219, potassium: 389, iron: 1.4, calcium: 42, magnesium: 23 } },
  cranberries: { fdcId: 171722, usda: "Cranberries, raw", standIn: !1, per100g: { kcal: 46, carbs: 11.97, sugars: 4.27, fibre: 3.6, protein: 0.46, fat: 0.13, vitC: 14, vitA: 3, vitK: 5, folate: 1, vitB6: 0.057, potassium: 80, iron: 0.23, calcium: 8, magnesium: 6 } },
  cabbage: { fdcId: 169975, usda: "Cabbage, raw", standIn: !1, per100g: { kcal: 25, carbs: 5.8, sugars: 3.2, fibre: 2.5, protein: 1.28, fat: 0.1, vitC: 36.6, vitA: 5, vitK: 76, folate: 43, vitB6: 0.124, potassium: 170, iron: 0.47, calcium: 40, magnesium: 12 } },
  parsnips: { fdcId: 170417, usda: "Parsnips, raw", standIn: !1, per100g: { kcal: 75, carbs: 17.99, sugars: 4.8, fibre: 4.9, protein: 1.2, fat: 0.3, vitC: 17, vitA: 0, vitK: 22.5, folate: 67, vitB6: 0.09, potassium: 375, iron: 0.59, calcium: 36, magnesium: 29 } },
  mushrooms: { fdcId: 168434, usda: "Mushrooms, brown, italian, or crimini, raw", standIn: !1, per100g: { kcal: 22, carbs: 4.3, sugars: 1.72, fibre: 0.6, protein: 2.5, fat: 0.1, vitC: 0, vitA: 0, vitK: 0, folate: 25, vitB6: 0.11, potassium: 448, iron: 0.4, calcium: 18, magnesium: 9 } },
  cucumbers: { fdcId: 168409, usda: "Cucumber, with peel, raw", standIn: !1, per100g: { kcal: 15, carbs: 3.63, sugars: 1.67, fibre: 0.5, protein: 0.65, fat: 0.11, vitC: 2.8, vitA: 5, vitK: 16.4, folate: 7, vitB6: 0.04, potassium: 147, iron: 0.28, calcium: 16, magnesium: 13 } },
  peppers: { fdcId: 169383, usda: "Peppers, sweet, yellow, raw", standIn: !1, per100g: { kcal: 27, carbs: 6.32, fibre: 0.9, protein: 1, fat: 0.21, vitC: 183.5, vitA: 10, folate: 26, vitB6: 0.168, potassium: 212, iron: 0.46, calcium: 11, magnesium: 12 } },
  vinetomatoes: { fdcId: 170457, usda: "Tomatoes, red, ripe, raw, year round average", standIn: !1, per100g: { kcal: 18, carbs: 3.89, sugars: 2.63, fibre: 1.2, protein: 0.88, fat: 0.2, vitC: 13.7, vitA: 42, vitK: 7.9, folate: 15, vitB6: 0.08, potassium: 237, iron: 0.27, calcium: 10, magnesium: 11 } },
  figs: { fdcId: 173021, usda: "Figs, raw", standIn: !1, per100g: { kcal: 74, carbs: 19.18, sugars: 16.26, fibre: 2.9, protein: 0.75, fat: 0.3, vitC: 2, vitA: 7, vitK: 4.7, folate: 6, vitB6: 0.113, potassium: 232, iron: 0.37, calcium: 35, magnesium: 17 } },
  persimmons: { fdcId: 169941, usda: "Persimmons, japanese, raw", standIn: !1, per100g: { kcal: 70, carbs: 18.59, sugars: 12.53, fibre: 3.6, protein: 0.58, fat: 0.19, vitC: 7.5, vitA: 81, vitK: 2.6, folate: 8, vitB6: 0.1, potassium: 161, iron: 0.15, calcium: 8, magnesium: 9 } },
  pomegranates: { fdcId: 169134, usda: "Pomegranates, raw", standIn: !1, per100g: { kcal: 83, carbs: 18.7, sugars: 13.67, fibre: 4, protein: 1.67, fat: 1.17, vitC: 10.2, vitA: 0, vitK: 16.4, folate: 38, vitB6: 0.075, potassium: 236, iron: 0.3, calcium: 10, magnesium: 12 } },
  chestnuts: { fdcId: 170575, usda: "Nuts, chestnuts, european, raw, peeled", standIn: !1, per100g: { kcal: 196, carbs: 44.17, protein: 1.63, fat: 1.25, vitC: 40.2, vitA: 1, folate: 58, vitB6: 0.352, potassium: 484, iron: 0.94, calcium: 19, magnesium: 30 } },
  asianpears: { fdcId: 168177, usda: "Pears, asian, raw", standIn: !1, per100g: { kcal: 42, carbs: 10.65, sugars: 7.05, fibre: 3.6, protein: 0.5, fat: 0.23, vitC: 3.8, vitA: 0, vitK: 4.5, folate: 8, vitB6: 0.022, potassium: 121, iron: 0, calcium: 4, magnesium: 8 } },
  clementines: { fdcId: 169105, usda: "Tangerines, (mandarin oranges), raw", standIn: !1, per100g: { kcal: 53, carbs: 13.34, sugars: 10.58, fibre: 1.8, protein: 0.81, fat: 0.31, vitC: 26.7, vitA: 34, vitK: 0, folate: 16, vitB6: 0.078, potassium: 166, iron: 0.15, calcium: 37, magnesium: 12 } },
  pomelo: { fdcId: 167754, usda: "Pummelo, raw", standIn: !1, per100g: { kcal: 38, carbs: 9.62, fibre: 1, protein: 0.76, fat: 0.04, vitC: 61, vitA: 0, vitB6: 0.036, potassium: 216, iron: 0.11, calcium: 4, magnesium: 6 } },
  radicchio: { fdcId: 168564, usda: "Radicchio, raw", standIn: !1, per100g: { kcal: 23, carbs: 4.48, sugars: 0.6, fibre: 0.9, protein: 1.43, fat: 0.25, vitC: 8, vitA: 1, vitK: 255.2, folate: 60, vitB6: 0.057, potassium: 302, iron: 0.57, calcium: 19, magnesium: 13 } },
  fennel: { fdcId: 169385, usda: "Fennel, bulb, raw", standIn: !1, per100g: { kcal: 31, carbs: 7.3, sugars: 3.93, fibre: 3.1, protein: 1.24, fat: 0.2, vitC: 12, vitA: 48, vitK: 62.8, folate: 27, vitB6: 0.047, potassium: 414, iron: 0.73, calcium: 49, magnesium: 17 } },
  chileancherries: { fdcId: 171719, usda: "Cherries, sweet, raw", standIn: !1, per100g: { kcal: 63, carbs: 16.01, sugars: 12.82, fibre: 2.1, protein: 1.06, fat: 0.2, vitC: 7, vitA: 3, vitK: 2.1, folate: 4, vitB6: 0.049, potassium: 222, iron: 0.36, calcium: 13, magnesium: 11 } },
  kiwi: { fdcId: 168153, usda: "Kiwifruit, green, raw", standIn: !1, per100g: { kcal: 61, carbs: 14.66, sugars: 8.99, fibre: 3, protein: 1.14, fat: 0.52, vitC: 92.7, vitA: 4, vitK: 40.3, folate: 25, vitB6: 0.063, potassium: 312, iron: 0.31, calcium: 34, magnesium: 17 } },
  meyer: { fdcId: 167746, usda: "Lemons, raw, without peel", standIn: !0, per100g: { kcal: 29, carbs: 9.32, sugars: 2.5, fibre: 2.8, protein: 1.1, fat: 0.3, vitC: 53, vitA: 1, vitK: 0, folate: 11, vitB6: 0.08, potassium: 138, iron: 0.6, calcium: 26, magnesium: 8 } },
  caracara: { fdcId: 169917, usda: "Oranges, raw, navels", standIn: !0, per100g: { kcal: 49, carbs: 12.54, sugars: 8.5, fibre: 2.2, protein: 0.91, fat: 0.15, vitC: 59.1, vitA: 12, vitK: 0, folate: 34, vitB6: 0.079, potassium: 166, iron: 0.13, calcium: 43, magnesium: 11 } },
  bloodoranges: { fdcId: 169097, usda: "Oranges, raw, all commercial varieties", standIn: !0, per100g: { kcal: 47, carbs: 11.75, sugars: 9.35, fibre: 2.4, protein: 0.94, fat: 0.12, vitC: 53.2, vitA: 11, vitK: 0, folate: 30, vitB6: 0.06, potassium: 181, iron: 0.1, calcium: 40, magnesium: 10 } },
  sumo: { fdcId: 169105, usda: "Tangerines, (mandarin oranges), raw", standIn: !0, per100g: { kcal: 53, carbs: 13.34, sugars: 10.58, fibre: 1.8, protein: 0.81, fat: 0.31, vitC: 26.7, vitA: 34, vitK: 0, folate: 16, vitB6: 0.078, potassium: 166, iron: 0.15, calcium: 37, magnesium: 12 } },
  artichokes: { fdcId: 169205, usda: "Artichokes, (globe or french), raw", standIn: !1, per100g: { kcal: 47, carbs: 10.51, sugars: 0.99, fibre: 5.4, protein: 3.27, fat: 0.15, vitC: 11.7, vitA: 1, vitK: 14.8, folate: 68, vitB6: 0.116, potassium: 370, iron: 1.28, calcium: 44, magnesium: 60 } },
  ataulfo: { fdcId: 169910, usda: "Mangos, raw", standIn: !0, per100g: { kcal: 60, carbs: 14.98, sugars: 13.66, fibre: 1.6, protein: 0.82, fat: 0.38, vitC: 36.4, vitA: 54, vitK: 4.2, folate: 43, vitB6: 0.119, potassium: 168, iron: 0.16, calcium: 11, magnesium: 10 } },
  alphonso: { fdcId: 169910, usda: "Mangos, raw", standIn: !0, per100g: { kcal: 60, carbs: 14.98, sugars: 13.66, fibre: 1.6, protein: 0.82, fat: 0.38, vitC: 36.4, vitA: 54, vitK: 4.2, folate: 43, vitB6: 0.119, potassium: 168, iron: 0.16, calcium: 11, magnesium: 10 } },
  fava: { fdcId: 170377, usda: "Broadbeans, immature seeds, raw", standIn: !1, per100g: { kcal: 72, carbs: 11.7, fibre: 4.2, protein: 5.6, fat: 0.6, vitC: 33, vitA: 18, folate: 96, vitB6: 0.038, potassium: 250, iron: 1.9, calcium: 22, magnesium: 38 } },
  lychee: { fdcId: 169086, usda: "Litchis, raw", standIn: !1, per100g: { kcal: 66, carbs: 16.53, sugars: 15.23, fibre: 1.3, protein: 0.83, fat: 0.44, vitC: 71.5, vitA: 0, vitK: 0.4, folate: 14, vitB6: 0.1, potassium: 171, iron: 0.31, calcium: 5, magnesium: 10 } },
  apricots: { fdcId: 171697, usda: "Apricots, raw", standIn: !1, per100g: { kcal: 48, carbs: 11.12, sugars: 9.24, fibre: 2, protein: 1.4, fat: 0.39, vitC: 10, vitA: 96, vitK: 3.3, folate: 9, vitB6: 0.054, potassium: 259, iron: 0.39, calcium: 13, magnesium: 10 } },
  beans: { fdcId: 169961, usda: "Beans, snap, green, raw", standIn: !1, per100g: { kcal: 31, carbs: 6.97, sugars: 3.26, fibre: 2.7, protein: 1.83, fat: 0.22, vitC: 12.2, vitA: 35, vitK: 43, folate: 33, vitB6: 0.141, potassium: 211, iron: 1.03, calcium: 37, magnesium: 25 } },
  radishes: { fdcId: 169276, usda: "Radishes, raw", standIn: !1, per100g: { kcal: 16, carbs: 3.4, sugars: 1.86, fibre: 1.6, protein: 0.68, fat: 0.1, vitC: 14.8, vitA: 0, vitK: 1.3, folate: 25, vitB6: 0.071, potassium: 233, iron: 0.34, calcium: 25, magnesium: 10 } },
  spinach: { fdcId: 168462, usda: "Spinach, raw", standIn: !1, per100g: { kcal: 23, carbs: 3.63, sugars: 0.42, fibre: 2.2, protein: 2.86, fat: 0.39, vitC: 28.1, vitA: 469, vitK: 482.9, folate: 194, vitB6: 0.195, potassium: 558, iron: 2.71, calcium: 99, magnesium: 79 } },
  eggplant: { fdcId: 169228, usda: "Eggplant, raw", standIn: !1, per100g: { kcal: 25, carbs: 5.88, sugars: 3.53, fibre: 3, protein: 0.98, fat: 0.18, vitC: 2.2, vitA: 1, vitK: 3.5, folate: 22, vitB6: 0.084, potassium: 229, iron: 0.23, calcium: 9, magnesium: 14 } },
  celery: { fdcId: 169988, usda: "Celery, raw", standIn: !1, per100g: { kcal: 14, carbs: 2.97, sugars: 1.34, fibre: 1.6, protein: 0.69, fat: 0.17, vitC: 3.1, vitA: 22, vitK: 29.3, folate: 36, vitB6: 0.074, potassium: 260, iron: 0.2, calcium: 40, magnesium: 11 } },
  watermelon: { fdcId: 167765, usda: "Watermelon, raw", standIn: !1, per100g: { kcal: 30, carbs: 7.55, sugars: 6.2, fibre: 0.4, protein: 0.61, fat: 0.15, vitC: 8.1, vitA: 28, vitK: 0.1, folate: 3, vitB6: 0.045, potassium: 112, iron: 0.24, calcium: 7, magnesium: 10 } },
  cantaloupe: { fdcId: 169092, usda: "Melons, cantaloupe, raw", standIn: !1, per100g: { kcal: 34, carbs: 8.16, sugars: 7.86, fibre: 0.9, protein: 0.84, fat: 0.19, vitC: 36.7, vitA: 169, vitK: 2.5, folate: 21, vitB6: 0.072, potassium: 267, iron: 0.21, calcium: 9, magnesium: 12 } },
  nectarines: { fdcId: 169914, usda: "Nectarines, raw", standIn: !1, per100g: { kcal: 44, carbs: 10.55, sugars: 7.89, fibre: 1.7, protein: 1.06, fat: 0.32, vitC: 5.4, vitA: 17, vitK: 2.2, folate: 5, vitB6: 0.025, potassium: 201, iron: 0.28, calcium: 6, magnesium: 9 } },
  currants: { fdcId: 173964, usda: "Currants, red and white, raw", standIn: !1, per100g: { kcal: 56, carbs: 13.8, sugars: 7.37, fibre: 4.3, protein: 1.4, fat: 0.2, vitC: 41, vitA: 2, vitK: 11, folate: 8, vitB6: 0.07, potassium: 275, iron: 1, calcium: 33, magnesium: 13 } },
  gooseberries: { fdcId: 173030, usda: "Gooseberries, raw", standIn: !1, per100g: { kcal: 44, carbs: 10.18, fibre: 4.3, protein: 0.88, fat: 0.58, vitC: 27.7, vitA: 15, folate: 6, vitB6: 0.08, potassium: 198, iron: 0.31, calcium: 25, magnesium: 10 } },
  rutabaga: { fdcId: 168454, usda: "Rutabagas, raw", standIn: !1, per100g: { kcal: 37, carbs: 8.62, sugars: 4.46, fibre: 2.3, protein: 1.08, fat: 0.16, vitC: 25, vitA: 0, vitK: 0.3, folate: 21, vitB6: 0.1, potassium: 305, iron: 0.44, calcium: 43, magnesium: 20 } },
  bokchoy: { fdcId: 170390, usda: "Cabbage, chinese (pak-choi), raw", standIn: !1, per100g: { kcal: 13, carbs: 2.18, sugars: 1.18, fibre: 1, protein: 1.5, fat: 0.2, vitC: 45, vitA: 223, vitK: 45.5, folate: 66, vitB6: 0.194, potassium: 252, iron: 0.8, calcium: 105, magnesium: 19 } },
  rapini: { fdcId: 170381, usda: "Broccoli raab, raw", standIn: !1, per100g: { kcal: 22, carbs: 2.85, sugars: 0.38, fibre: 2.7, protein: 3.17, fat: 0.49, vitC: 20.2, vitA: 131, vitK: 224, folate: 83, vitB6: 0.171, potassium: 196, iron: 2.14, calcium: 108, magnesium: 22 } },
  daikon: { fdcId: 168451, usda: "Radishes, oriental, raw", standIn: !1, per100g: { kcal: 18, carbs: 4.1, sugars: 2.5, fibre: 1.6, protein: 0.6, fat: 0.1, vitC: 22, vitA: 0, vitK: 0.3, folate: 28, vitB6: 0.046, potassium: 227, iron: 0.4, calcium: 27, magnesium: 16 } },
  morels: { fdcId: 168423, usda: "Mushrooms, morel, raw", standIn: !1, per100g: { kcal: 31, carbs: 5.1, sugars: 0.6, fibre: 2.8, protein: 3.12, fat: 0.57, vitA: 0, folate: 9, vitB6: 0.136, potassium: 411, iron: 12.18, calcium: 43, magnesium: 19 } },
  chanterelles: { fdcId: 168422, usda: "Mushrooms, Chanterelle, raw", standIn: !1, per100g: { kcal: 32, carbs: 6.86, sugars: 1.16, fibre: 3.8, protein: 1.49, fat: 0.53, folate: 2, vitB6: 0.044, potassium: 506, iron: 3.47, calcium: 15, magnesium: 13 } },
  quince: { fdcId: 168163, usda: "Quinces, raw", standIn: !1, per100g: { kcal: 57, carbs: 15.3, fibre: 1.9, protein: 0.4, fat: 0.1, vitC: 15, vitA: 2, folate: 3, vitB6: 0.04, potassium: 197, iron: 0.7, calcium: 11, magnesium: 8 } },
  jujube: { fdcId: 168151, usda: "Jujube, raw", standIn: !1, per100g: { kcal: 79, carbs: 20.23, protein: 1.2, fat: 0.2, vitC: 69, vitA: 2, vitB6: 0.081, potassium: 250, iron: 0.48, calcium: 21, magnesium: 10 } },
  cherimoya: { fdcId: 173953, usda: "Cherimoya, raw", standIn: !1, per100g: { kcal: 75, carbs: 17.71, sugars: 12.87, fibre: 3, protein: 1.57, fat: 0.68, vitC: 12.6, vitA: 0, folate: 23, vitB6: 0.257, potassium: 287, iron: 0.27, calcium: 10, magnesium: 17 } },
  durian: { fdcId: 168192, usda: "Durian, raw or frozen", standIn: !1, per100g: { kcal: 147, carbs: 27.09, fibre: 3.8, protein: 1.47, fat: 5.33, vitC: 19.7, vitA: 2, vitB6: 0.316, potassium: 436, iron: 0.43, calcium: 6, magnesium: 30 } },
  longan: { fdcId: 169089, usda: "Longans, raw", standIn: !1, per100g: { kcal: 60, carbs: 15.14, fibre: 1.1, protein: 1.31, fat: 0.1, vitC: 84, potassium: 266, iron: 0.13, calcium: 1, magnesium: 10 } },
  pricklypear: { fdcId: 167750, usda: "Prickly pears, raw", standIn: !1, per100g: { kcal: 41, carbs: 9.57, fibre: 3.6, protein: 0.73, fat: 0.51, vitC: 14, vitA: 2, folate: 6, vitB6: 0.06, potassium: 220, iron: 0.3, calcium: 56, magnesium: 85 } },
  groundcherries: { fdcId: 173043, usda: "Groundcherries, (cape-gooseberries or poha), raw", standIn: !0, per100g: { kcal: 53, carbs: 11.2, protein: 1.9, fat: 0.7, vitC: 11, vitA: 36, iron: 1, calcium: 9 } },
  koreanmelon: { fdcId: 169911, usda: "Melons, honeydew, raw", standIn: !0, per100g: { kcal: 36, carbs: 9.09, sugars: 8.12, fibre: 0.8, protein: 0.54, fat: 0.14, vitC: 18, vitA: 3, vitK: 2.9, folate: 19, vitB6: 0.088, potassium: 228, iron: 0.17, calcium: 6, magnesium: 10 } }
}, an = {
  fat: 75,
  fibre: 28,
  sugars: 100,
  vitC: 90,
  vitA: 900,
  vitK: 120,
  folate: 400,
  vitB6: 1.7,
  potassium: 3400,
  iron: 18,
  calcium: 1300,
  magnesium: 420
}, ft = {
  kcal: "kcal",
  carbs: "g",
  sugars: "g",
  fibre: "g",
  protein: "g",
  fat: "g",
  vitC: "mg",
  vitA: "µg",
  vitK: "µg",
  folate: "µg",
  vitB6: "mg",
  potassium: "mg",
  iron: "mg",
  calcium: "mg",
  magnesium: "mg"
}, gt = ["vitC", "vitA", "vitK", "folate", "vitB6", "potassium", "magnesium", "iron", "calcium"], yn = (n, s) => s == null || !an[n] ? null : s / an[n] * 100;
function ye(n, s) {
  const t = n >= 100 ? 0 : n >= 10 || n >= 1 ? 1 : 2;
  return n.toLocaleString(s === "de" ? "de-DE" : "en-CA", { maximumFractionDigits: t });
}
function pt({ item: n }) {
  const { t: s, lang: t } = te(), a = jn[n.id];
  if (!a) return /* @__PURE__ */ e.jsx("p", { className: "fine", children: s.nutrition.none });
  const r = a.per100g, l = ["carbs", "sugars", "fibre", "protein", "fat"], o = gt.map((i) => ({ k: i, pct: yn(i, r[i]) })).filter((i) => i.pct != null && i.pct >= 1).sort((i, c) => c.pct - i.pct).slice(0, 5);
  return /* @__PURE__ */ e.jsxs("div", { className: "nutrition", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "nut-head", children: [
      /* @__PURE__ */ e.jsx("span", { className: "nut-kcal", children: r.kcal != null ? ye(r.kcal, t) : "–" }),
      /* @__PURE__ */ e.jsx("span", { className: "nut-kcal-unit", children: "kcal" }),
      /* @__PURE__ */ e.jsx("span", { className: "nut-per", children: s.nutrition.per100 })
    ] }),
    /* @__PURE__ */ e.jsx("dl", { className: "nut-macros", children: l.map((i) => /* @__PURE__ */ e.jsxs("div", { className: i === "sugars" ? "sub" : "", children: [
      /* @__PURE__ */ e.jsx("dt", { children: s.nutrition.names[i] }),
      /* @__PURE__ */ e.jsx("dd", { children: r[i] != null ? `${ye(r[i], t)} g` : "–" })
    ] }, i)) }),
    o.length > 0 && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
      /* @__PURE__ */ e.jsx("h4", { children: s.nutrition.micros }),
      /* @__PURE__ */ e.jsx("ul", { className: "nut-micros", children: o.map(({ k: i, pct: c }) => /* @__PURE__ */ e.jsxs("li", { children: [
        /* @__PURE__ */ e.jsx("span", { className: "nut-name", children: s.nutrition.names[i] }),
        /* @__PURE__ */ e.jsx("span", { className: "nut-bar", "aria-hidden": !0, children: /* @__PURE__ */ e.jsx("i", { style: { width: `${Math.min(100, c)}%` } }) }),
        /* @__PURE__ */ e.jsxs("span", { className: "nut-pct", children: [
          ye(c, t),
          " %",
          /* @__PURE__ */ e.jsxs("small", { children: [
            " · ",
            ye(r[i], t),
            " ",
            ft[i]
          ] })
        ] })
      ] }, i)) })
    ] }),
    a.standIn && /* @__PURE__ */ e.jsx("p", { className: "note", children: s.nutrition.standIn(a.usda) }),
    /* @__PURE__ */ e.jsx("p", { className: "fine", children: s.nutrition.source(a.usda, a.fdcId) })
  ] });
}
function bt({ items: n, onPick: s }) {
  const t = te(), r = ["vitC", "fibre", "potassium"].map((l) => {
    const o = n.map((i) => {
      var c;
      return { p: i, pct: yn(l, (c = jn[i.id]) == null ? void 0 : c.per100g[l]) };
    }).filter((i) => i.pct != null && i.pct > 0).sort((i, c) => c.pct - i.pct).slice(0, 3);
    return { k: l, top: o };
  }).filter((l) => l.top.length);
  return r.length ? /* @__PURE__ */ e.jsxs("div", { className: "nut-stars", children: [
    r.map(({ k: l, top: o }) => /* @__PURE__ */ e.jsxs("div", { className: "nut-star-row", children: [
      /* @__PURE__ */ e.jsx("span", { className: "nut-star-label", children: t.t.nutrition.names[l] }),
      /* @__PURE__ */ e.jsx("div", { className: "chips", children: o.map(({ p: i, pct: c }) => /* @__PURE__ */ e.jsxs("button", { className: "chip", onClick: () => s(i), children: [
        /* @__PURE__ */ e.jsx(ze, { item: i, size: 22 }),
        t.item(i).name,
        /* @__PURE__ */ e.jsxs("span", { className: "chip-price", children: [
          ye(c, t.lang),
          " %"
        ] })
      ] }, i.id)) })
    ] }, l)),
    /* @__PURE__ */ e.jsx("p", { className: "fine", children: t.t.nutrition.starsNote })
  ] }) : null;
}
const kt = {
  "monash-list": { label: "Monash University: High and low FODMAP foods", url: "https://www.monashfodmap.com/about-fodmap-and-ibs/high-and-low-fodmap-foods/", date: "" },
  "monash-fibre": { label: "Monash University blog: Getting enough fibre", url: "https://www.monashfodmap.com/blog/getting-enough-fibre/", date: "2021-01" },
  "ge-fruit": { label: "George Eats: Low FODMAP fruits (Monash app data)", url: "https://georgeats.com/posts/resources/low-fodmap-fruits-recipes-that-use-them/", date: "2026-08" },
  "ge-apples": { label: "George Eats: Are apples low FODMAP? (Monash app data)", url: "https://georgeats.com/posts/resources/are-apples-low-fodmap/", date: "2026-08" },
  "ge-celery": { label: "George Eats: Is celery low FODMAP? (Monash app data)", url: "https://georgeats.com/posts/resources/is-celery-low-fodmap/", date: "2026-08" },
  "ge-potatoes": { label: "George Eats: Are potatoes low FODMAP? (Monash app data)", url: "https://georgeats.com/posts/resources/are-potatoes-low-fodmap/", date: "2026-08" },
  "ge-kale": { label: "George Eats: Is kale low FODMAP? (Monash app data)", url: "https://georgeats.com/posts/resources/is-kale-low-fodmap/", date: "2026-08" },
  "ge-greenbeans": { label: "George Eats: Low FODMAP green beans (Monash app data)", url: "https://georgeats.com/recipes/low-fodmap-green-beans/", date: "2026-08" },
  "ge-carrots": { label: "George Eats: Are carrots low FODMAP? (Monash app data)", url: "https://georgeats.com/posts/resources/are-carrots-low-fodmap/", date: "2026-08" },
  "ge-cabbage": { label: "George Eats: Low FODMAP spring roll filling (Monash app data)", url: "https://georgeats.com/recipes/low-fodmap-spring-roll-filling-vegan/", date: "2026-08" },
  "ge-broccoli": { label: "George Eats: Low FODMAP broccoli cheddar soup (Monash app data)", url: "https://georgeats.com/recipes/low-fodmap-broccoli-cheddar-soup/", date: "2026-08" }
}, U = (n, s, t, a) => ({
  rating: n >= 150 ? "low" : "limited",
  upTo: n,
  types: s,
  src: t,
  note: a
}), q = (n, s) => ({ rating: "high", types: n, src: "monash-list", note: s }), ve = { rating: "low", src: "monash-list" }, Pe = (n, s) => ({ rating: "limited", at: n, src: "monash-fibre", note: s }), S = (n, s) => ({ rating: "untested", note: n, src: s }), xt = {
  // ── Ontario ──
  maple: ve,
  ramps: S({ en: "Not tested. Ramps are alliums, like garlic and onion, which are high in fructans.", de: "Nicht getestet. Bärlauch-Verwandte sind Lauchgewächse wie Knoblauch und Zwiebel, und die sind reich an Fruktanen." }),
  rhubarb: U(500, void 0, "ge-fruit"),
  fiddleheads: S(),
  asparagus: q(void 0),
  strawberries: U(74, ["fructose"], "ge-fruit"),
  peas: q(void 0, { en: "Monash lists green peas as high.", de: "Monash führt grüne Erbsen als FODMAP-reich." }),
  lettuce: ve,
  cherries: q(["fructose", "sorbitol"]),
  raspberries: U(74, ["fructose"], "ge-fruit"),
  blueberries: U(500, void 0, "ge-fruit"),
  corn: Pe(38, { en: "Half a cob (38 g, fresh) tested low.", de: "Ein halber Kolben (38 g, frisch) wurde als arm getestet." }),
  zucchini: { rating: "limited", upTo: 65, src: "ge-apples" },
  tomatoes: S({ en: "Published figures disagree, so none is shown here.", de: "Die veröffentlichten Werte widersprechen sich, daher steht hier keiner." }),
  peaches: q(["sorbitol"]),
  plums: q(["sorbitol"]),
  pears: q(["fructose"]),
  apples: {
    rating: "limited",
    upTo: 42,
    types: ["sorbitol", "fructose"],
    src: "ge-apples",
    note: {
      en: "Depends on the variety: unpeeled Granny Smith up to 42 g, unpeeled pink apples only 20 g. A whole apple is high in sorbitol and fructose.",
      de: "Je nach Sorte: Granny Smith mit Schale bis 42 g, rosa Äpfel mit Schale nur 20 g. Ein ganzer Apfel ist reich an Sorbit und Fruktose."
    }
  },
  grapes: S({
    en: "Concord grapes have not been tested. Seedless table grapes are low FODMAP only up to about 14 g (fructose).",
    de: "Concord-Trauben wurden nicht getestet. Kernlose Tafeltrauben sind nur bis etwa 14 g FODMAP-arm (Fruktose)."
  }, "ge-fruit"),
  garlic: q(["fructans"]),
  broccoli: {
    rating: "low",
    upTo: 207,
    types: ["fructose"],
    src: "ge-broccoli",
    note: { en: "Florets. The stalks are low only up to 42 g.", de: "Röschen. Die Stiele sind nur bis 42 g FODMAP-arm." }
  },
  cauliflower: S(),
  kale: U(221, ["gos"], "ge-kale", { en: "Monash has tested Tuscan kale (cavolo nero) only.", de: "Monash hat nur Schwarzkohl (Cavolo nero) getestet." }),
  carrots: U(500, void 0, "ge-carrots"),
  beets: S(),
  potatoes: U(500, void 0, "ge-potatoes", { en: "White and purple, unpeeled.", de: "Weiße und violette, ungeschält." }),
  onions: q(["fructans"]),
  leeks: q(["fructans"]),
  sweetpotato: U(149, ["fructans"], "ge-potatoes", { en: "Orange and purple sweet potatoes; white ones up to 139 g.", de: "Orange und violette Süßkartoffeln; weiße bis 139 g." }),
  pumpkin: S(),
  squash: S(),
  brussels: S(),
  cranberries: S(),
  cabbage: U(193, ["fructans"], "ge-cabbage", { en: "Common cabbage; 75 g is a typical low FODMAP serve.", de: "Weißkohl; 75 g sind eine übliche FODMAP-arme Portion." }),
  parsnips: Pe(75, { en: "One medium parsnip (75 g) tested low.", de: "Eine mittlere Pastinake (75 g) wurde als arm getestet." }),
  mushrooms: q(["mannitol"], { en: "Common mushrooms.", de: "Gewöhnliche Champignons." }),
  cucumbers: ve,
  peppers: q(void 0, { en: "Monash lists red bell peppers as high and green ones as low.", de: "Monash führt rote Paprika als FODMAP-reich, grüne als arm." }),
  vinetomatoes: S({ en: "Published figures disagree, so none is shown here.", de: "Die veröffentlichten Werte widersprechen sich, daher steht hier keiner." }),
  beans: U(119, ["sorbitol"], "ge-greenbeans"),
  radishes: S(),
  spinach: Pe(75, { en: "Baby spinach, 1½ cups (75 g), tested low.", de: "Babyspinat, 1½ Tassen (75 g), wurde als arm getestet." }),
  eggplant: ve,
  celery: U(74, ["mannitol"], "ge-celery", { en: "Stalks. The leaves are low up to 243 g.", de: "Stangen. Die Blätter sind bis 243 g arm." }),
  watermelon: { rating: "high", upTo: 23, types: ["fructose"], src: "ge-fruit", note: { en: "Low FODMAP only up to 23 g.", de: "Nur bis 23 g FODMAP-arm." } },
  cantaloupe: U(149, ["fructans"], "ge-fruit"),
  nectarines: q(void 0),
  haskap: S(),
  currants: S(),
  gooseberries: S(),
  scapes: S({ en: "Not tested. Garlic itself is high in fructans.", de: "Nicht getestet. Knoblauch selbst ist reich an Fruktanen." }),
  rutabaga: S(),
  bokchoy: ve,
  rapini: S(),
  daikon: S(),
  pawpaw: S({ en: "Not tested. (Not the same fruit as papaya, which is low.)", de: "Nicht getestet. (Nicht dieselbe Frucht wie Papaya, die arm ist.)" }),
  groundcherries: S(),
  morels: S(),
  chanterelles: S(),
  // ── imports ──
  figs: q(["fructose"]),
  persimmons: U(64, ["fructans"], "ge-fruit"),
  pomegranates: U(52, ["fructans"], "ge-fruit"),
  chestnuts: S(),
  asianpears: q(["fructose", "sorbitol"]),
  clementines: S({
    en: "Monash removed its clementine entry. Mandarins are low up to 96 g (fructose above).",
    de: "Monash hat den Eintrag für Clementinen entfernt. Mandarinen sind bis 96 g arm (darüber Fruktose)."
  }, "ge-fruit"),
  pomelo: S({ en: "Not tested. Grapefruit is low up to 120 g.", de: "Nicht getestet. Grapefruit ist bis 120 g arm." }, "ge-fruit"),
  radicchio: S(),
  fennel: S(),
  chileancherries: q(["fructose", "sorbitol"]),
  kiwi: { rating: "low", upTo: 275, types: ["fructans"], src: "ge-fruit", note: { en: "Green kiwi up to 275 g; gold up to 178 g.", de: "Grüne Kiwi bis 275 g, gelbe bis 178 g." } },
  meyer: S({ en: "Not tested as a fruit. Lemon juice is low up to 177 g.", de: "Als Frucht nicht getestet. Zitronensaft ist bis 177 g arm." }, "ge-fruit"),
  caracara: U(151, ["fructose"], "ge-fruit", { en: "Cara Cara is a navel orange; navel oranges are low up to 151 g.", de: "Cara Cara ist eine Navelorange; Navelorangen sind bis 151 g arm." }),
  bloodoranges: S({ en: "Not tested. Navel oranges are low up to 151 g.", de: "Nicht getestet. Navelorangen sind bis 151 g arm." }, "ge-fruit"),
  sumo: S({ en: "Not tested. Mandarins are low up to 96 g.", de: "Nicht getestet. Mandarinen sind bis 96 g arm." }, "ge-fruit"),
  artichokes: q(["fructans"]),
  ataulfo: { rating: "high", upTo: 8, types: ["fructose"], src: "ge-fruit", note: { en: "Mango is low FODMAP only up to 8 g.", de: "Mango ist nur bis 8 g FODMAP-arm." } },
  alphonso: { rating: "high", upTo: 8, types: ["fructose"], src: "ge-fruit", note: { en: "Mango is low FODMAP only up to 8 g.", de: "Mango ist nur bis 8 g FODMAP-arm." } },
  fava: S(),
  lychee: S(),
  apricots: S(),
  quince: S(),
  pricklypear: { rating: "low", at: 166, src: "ge-fruit" },
  jujube: S(),
  cherimoya: S(),
  koreanmelon: S(),
  greenalmonds: S(),
  durian: U(500, void 0, "ge-fruit"),
  mangosteen: U(102, ["fructans"], "ge-fruit"),
  rambutan: S({ en: "Published sources disagree, so none is shown here.", de: "Die veröffentlichten Quellen widersprechen sich, daher steht hier keine." }),
  longan: S(),
  dates: S({ en: "Fresh dates have not been tested. Dried pitted dates are low up to 45 g.", de: "Frische Datteln wurden nicht getestet. Getrocknete, entsteinte sind bis 45 g arm." }, "ge-fruit")
};
function wt({ item: n }) {
  var c;
  const { lang: s, t } = te(), a = xt[n.id], r = t.fodmap;
  if (!a) return /* @__PURE__ */ e.jsx("p", { className: "fine", children: r.untested });
  const l = (c = a.types) == null ? void 0 : c.map((h) => r.types[h]).join(", "), o = a.src ? kt[a.src] : null, i = (h) => {
    const [m, p] = h.split("-").map(Number);
    return new Intl.DateTimeFormat(s === "de" ? "de-DE" : "en-CA", { month: "long", year: "numeric" }).format(new Date(m, p - 1, 1));
  };
  return /* @__PURE__ */ e.jsxs("div", { className: "fodmap", children: [
    /* @__PURE__ */ e.jsxs("p", { className: "fodmap-line", children: [
      /* @__PURE__ */ e.jsx("span", { className: `pill fodmap-${a.rating}`, children: r.rating[a.rating] }),
      a.upTo != null && a.rating !== "untested" && /* @__PURE__ */ e.jsxs("span", { className: "fodmap-serve", children: [
        r.upTo(a.upTo),
        l && a.rating !== "high" && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          " · ",
          r.above(l)
        ] })
      ] }),
      a.at != null && /* @__PURE__ */ e.jsx("span", { className: "fodmap-serve", children: r.at(a.at) }),
      a.rating === "high" && a.upTo == null && l && /* @__PURE__ */ e.jsx("span", { className: "fodmap-serve", children: l })
    ] }),
    a.note && /* @__PURE__ */ e.jsx("p", { className: "note", children: a.note[s] }),
    a.rating === "untested" && !a.note && /* @__PURE__ */ e.jsx("p", { className: "fine", children: r.untested }),
    o && /* @__PURE__ */ e.jsxs("p", { className: "fine", children: [
      r.source,
      " ",
      /* @__PURE__ */ e.jsx("a", { href: o.url, target: "_blank", rel: "noopener noreferrer", children: o.label }),
      o.date && /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        " (",
        i(o.date),
        ")"
      ] }),
      ". ",
      r.perMeal
    ] })
  ] });
}
function vt({ source: n, month: s }) {
  const { t, months: a } = te();
  return /* @__PURE__ */ e.jsx("div", { className: "strip", "aria-hidden": !0, children: a.map((r, l) => {
    const o = fn(n, l);
    return /* @__PURE__ */ e.jsx("div", { className: `cell ${o}${l === s ? " now" : ""}`, title: `${r}: ${t.status[o]}`, children: r[0] }, r);
  }) });
}
const jt = /* @__PURE__ */ new Set(["maple", "ramps", "fiddleheads", "pawpaw", "groundcherries", "morels", "chanterelles"]);
function yt(n) {
  return n.origin === "import" ? "import" : jt.has(n.id) ? "local" : "foodland";
}
function rn(n) {
  return n.name.replace(/\s*\(.*\)/, "").toLowerCase();
}
function Mt({ base: n, month: s, pinned: t, onClose: a }) {
  const r = te(), { t: l, mon: o, months: i } = r, c = r.item(n), { status: h, source: m } = we(c, s), p = h === "off" || h === "storage" ? Gn(c, s) : null, g = Dn(c.where);
  return /* @__PURE__ */ e.jsxs("div", { className: "detail", children: [
    /* @__PURE__ */ e.jsxs("div", { className: "detail-head", children: [
      /* @__PURE__ */ e.jsx(ze, { item: c, size: 76 }),
      /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsx("div", { className: "eyebrow", children: l.origin[c.origin] }),
        /* @__PURE__ */ e.jsx("h2", { children: c.name }),
        /* @__PURE__ */ e.jsxs("span", { className: `pill ${h}`, children: [
          l.statusIn(l.status[h], o[s]),
          h !== "off" && c.origin !== "local" ? ` · ${m.region}` : ""
        ] }),
        p !== null && /* @__PURE__ */ e.jsx("span", { className: "next", children: l.freshAgain(i[(s + p) % 12]) })
      ] }),
      t && /* @__PURE__ */ e.jsx("button", { className: "close", onClick: a, "aria-label": l.closeDetails, children: "×" })
    ] }),
    /* @__PURE__ */ e.jsx("p", { className: "blurb", children: c.blurb }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: l.season }),
      c.sources.map((k) => {
        var f;
        return /* @__PURE__ */ e.jsxs("div", { className: "source", children: [
          /* @__PURE__ */ e.jsxs("div", { className: "source-head", children: [
            /* @__PURE__ */ e.jsx("strong", { children: k.region }),
            /* @__PURE__ */ e.jsxs("span", { children: [
              r.range(k.months),
              (f = k.peak) != null && f.length ? ` · ${l.peakWord} ${r.range(k.peak)}` : ""
            ] })
          ] }),
          /* @__PURE__ */ e.jsx(vt, { source: k, month: s }),
          k.note && /* @__PURE__ */ e.jsx("p", { className: "note", children: k.note })
        ] }, k.region);
      }),
      /* @__PURE__ */ e.jsxs("div", { className: "strip-key", children: [
        /* @__PURE__ */ e.jsx("span", { className: "k peak" }),
        " ",
        l.key.peak,
        " ",
        /* @__PURE__ */ e.jsx("span", { className: "k season" }),
        " ",
        l.key.season,
        " ",
        /* @__PURE__ */ e.jsx("span", { className: "k storage" }),
        " ",
        l.key.storage
      ] }),
      /* @__PURE__ */ e.jsx("p", { className: "fine", children: l.seasonSource[yt(c)] })
    ] }),
    /* @__PURE__ */ e.jsxs("section", { className: "two", children: [
      /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsx("h3", { children: l.picking }),
        /* @__PURE__ */ e.jsx("p", { children: c.pick })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { children: [
        /* @__PURE__ */ e.jsx("h3", { children: l.keeping }),
        /* @__PURE__ */ e.jsx("p", { children: c.keep })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: l.nutrition.title }),
      /* @__PURE__ */ e.jsx(pt, { item: n })
    ] }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: l.fodmap.title }),
      /* @__PURE__ */ e.jsx(wt, { item: n })
    ] }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: l.deals.title }),
      /* @__PURE__ */ e.jsx(ht, { item: n })
    ] }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: l.whereToLook }),
      c.where.includes("southasian") && /* @__PURE__ */ e.jsx("p", { className: "note", children: l.southAsianNote }),
      /* @__PURE__ */ e.jsxs("div", { className: "area favorites", children: [
        /* @__PURE__ */ e.jsxs("div", { className: "area-head", children: [
          /* @__PURE__ */ e.jsx("strong", { children: l.yourStores }),
          /* @__PURE__ */ e.jsx("a", { href: qe(rn(n), "M4P"), target: "_blank", rel: "noreferrer", children: l.flyerDeals })
        ] }),
        /* @__PURE__ */ e.jsx("ul", { className: "stores", children: hn.map((k) => /* @__PURE__ */ e.jsx(on, { raw: k }, k.id)) })
      ] }),
      /* @__PURE__ */ e.jsxs("details", { className: "more-stores", children: [
        /* @__PURE__ */ e.jsx("summary", { children: l.moreStores }),
        Pn.map(({ area: k, postal: f }) => {
          const u = g.filter((y) => y.area === k);
          return u.length === 0 ? null : /* @__PURE__ */ e.jsxs("div", { className: "area", children: [
            /* @__PURE__ */ e.jsxs("div", { className: "area-head", children: [
              /* @__PURE__ */ e.jsx("strong", { children: k }),
              /* @__PURE__ */ e.jsx("a", { href: qe(rn(n), f), target: "_blank", rel: "noreferrer", children: l.flyerDeals })
            ] }),
            /* @__PURE__ */ e.jsx("ul", { className: "stores", children: u.map((y) => /* @__PURE__ */ e.jsx(on, { raw: y }, y.id)) })
          ] }, k);
        })
      ] })
    ] })
  ] });
}
function on({ raw: n }) {
  const s = te(), { t } = s, a = s.store(n);
  return /* @__PURE__ */ e.jsxs("li", { children: [
    /* @__PURE__ */ e.jsxs("div", { children: [
      /* @__PURE__ */ e.jsxs("span", { className: "store-name", children: [
        a.favorite && /* @__PURE__ */ e.jsx("span", { className: "fav", "aria-hidden": !0, children: "♥ " }),
        a.name
      ] }),
      /* @__PURE__ */ e.jsx("span", { className: "store-near", children: a.near }),
      a.note && /* @__PURE__ */ e.jsx("span", { className: "store-note", children: a.note })
    ] }),
    /* @__PURE__ */ e.jsxs("div", { className: "store-links", children: [
      /* @__PURE__ */ e.jsx("a", { href: On(n), target: "_blank", rel: "noreferrer", children: t.map }),
      a.url && /* @__PURE__ */ e.jsx("a", { href: a.url, target: "_blank", rel: "noreferrer", children: a.urlKind === "site" ? t.website : t.flyer })
    ] })
  ] });
}
function je({ items: n, onPick: s }) {
  const t = te();
  return n.length ? /* @__PURE__ */ e.jsx("div", { className: "chips", children: n.map((a) => /* @__PURE__ */ e.jsxs("button", { className: "chip", onClick: () => s(a), children: [
    /* @__PURE__ */ e.jsx(ze, { item: a, size: 26 }),
    t.item(a).name
  ] }, a.id)) }) : /* @__PURE__ */ e.jsx("p", { className: "fine", children: t.t.nothing });
}
function St({ month: n, visible: s, onPick: t }) {
  const { t: a, months: r } = te(), l = pe.filter((f) => s.has(f.id)), o = (f) => l.filter(f), i = (f, u = n) => we(f, u).status, c = (n + 1) % 12, h = o((f) => f.origin === "local" && i(f) === "peak"), m = o((f) => f.origin === "local" && i(f) === "season"), p = o((f) => f.origin === "import" && (i(f) === "peak" || i(f) === "season")), g = o((f) => f.origin === "local" && i(f) === "storage"), k = o((f) => f.origin !== "yearround" && (i(f) === "off" || i(f) === "storage") && ["peak", "season"].includes(i(f, c)));
  return /* @__PURE__ */ e.jsxs("div", { className: "overview", children: [
    /* @__PURE__ */ e.jsx("div", { className: "eyebrow", children: a.whatToBuy }),
    /* @__PURE__ */ e.jsx("h2", { children: r[n] }),
    /* @__PURE__ */ e.jsx("p", { className: "blurb", children: a.intro }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: a.deals.overview }),
      /* @__PURE__ */ e.jsx(mt, { items: l, onPick: t })
    ] }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: a.peakLocal }),
      /* @__PURE__ */ e.jsx(je, { items: h, onPick: t })
    ] }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: a.alsoLocal }),
      /* @__PURE__ */ e.jsx(je, { items: m, onPick: t })
    ] }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: a.importsPrime }),
      /* @__PURE__ */ e.jsx(je, { items: p, onPick: t })
    ] }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: a.fromStorage }),
      /* @__PURE__ */ e.jsx(je, { items: g, onPick: t })
    ] }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: a.nutrition.stars }),
      /* @__PURE__ */ e.jsx(bt, { items: [...h, ...m, ...p], onPick: t })
    ] }),
    /* @__PURE__ */ e.jsxs("section", { children: [
      /* @__PURE__ */ e.jsx("h3", { children: a.arriving(r[c]) }),
      /* @__PURE__ */ e.jsx(je, { items: k, onPick: t })
    ] })
  ] });
}
function Ct({ item: n, pinned: s, month: t, visible: a, onPick: r, onClose: l }) {
  return /* @__PURE__ */ e.jsx("aside", { className: `sidebar${n ? " has-item" : ""}${n && s ? " is-pinned" : ""}`, children: n ? /* @__PURE__ */ e.jsx(Mt, { base: n, month: t, pinned: s, onClose: l }, n.id) : /* @__PURE__ */ e.jsx(St, { month: t, visible: a, onPick: r }) });
}
const Ve = [
  { id: "toronto", name: { de: "Toronto", en: "Toronto" }, tz: "America/Toronto", lat: 43.65, lon: -79.38 },
  { id: "seoul", name: { de: "Seoul", en: "Seoul" }, tz: "Asia/Seoul", lat: 37.57, lon: 126.98 },
  { id: "milan", name: { de: "Mailand", en: "Milan" }, tz: "Europe/Rome", lat: 45.46, lon: 9.19 }
], It = 15 * 60 * 1e3, Mn = Ve.map((n) => n.lat).join(","), Sn = Ve.map((n) => n.lon).join(","), At = `https://api.open-meteo.com/v1/forecast?latitude=${Mn}&longitude=${Sn}&current=temperature_2m,apparent_temperature,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,uv_index_max&forecast_days=1&timezone=auto`, $t = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${Mn}&longitude=${Sn}&current=us_aqi,uv_index&timezone=auto`;
async function Lt() {
  const [n, s] = await Promise.all([
    fetch(At).then((r) => r.ok ? r.json() : Promise.reject(r.status)),
    // air quality is a nice-to-have; weather still shows if it fails
    fetch($t).then((r) => r.ok ? r.json() : null).catch(() => null)
  ]), t = Array.isArray(n) ? n : [n], a = s ? Array.isArray(s) ? s : [s] : null;
  return t.map((r, l) => {
    var o, i, c, h;
    return {
      temp: r.current.temperature_2m,
      feels: r.current.apparent_temperature,
      code: r.current.weather_code,
      isDay: r.current.is_day === 1,
      hi: r.daily.temperature_2m_max[0],
      lo: r.daily.temperature_2m_min[0],
      uvMax: r.daily.uv_index_max[0],
      uv: ((i = (o = a == null ? void 0 : a[l]) == null ? void 0 : o.current) == null ? void 0 : i.uv_index) ?? null,
      aqi: ((h = (c = a == null ? void 0 : a[l]) == null ? void 0 : c.current) == null ? void 0 : h.us_aqi) ?? null
    };
  });
}
function Kt(n) {
  return n === 0 || n === 1 ? "clear" : n === 2 ? "partly" : n === 3 ? "cloudy" : n === 45 || n === 48 ? "fog" : n >= 51 && n <= 57 ? "drizzle" : n >= 61 && n <= 67 || n >= 80 && n <= 82 ? "rain" : n >= 71 && n <= 77 || n === 85 || n === 86 ? "snow" : n >= 95 ? "storm" : "cloudy";
}
const Nt = {
  de: { clear: "Klar", partly: "Teils bewölkt", cloudy: "Bewölkt", fog: "Nebel", drizzle: "Nieselregen", rain: "Regen", snow: "Schnee", storm: "Gewitter" },
  en: { clear: "Clear", partly: "Partly cloudy", cloudy: "Cloudy", fog: "Fog", drizzle: "Drizzle", rain: "Rain", snow: "Snow", storm: "Thunderstorm" }
};
function Ft(n, s) {
  const t = s === "de";
  return n <= 50 ? { label: t ? "Gut" : "Good", color: "#4f9a3a" } : n <= 100 ? { label: t ? "Mäßig" : "Moderate", color: "#d9a62a" } : n <= 150 ? { label: t ? "Ungesund für Empfindliche" : "Unhealthy for sensitive groups", color: "#e0762a" } : n <= 200 ? { label: t ? "Ungesund" : "Unhealthy", color: "#c8382e" } : n <= 300 ? { label: t ? "Sehr ungesund" : "Very unhealthy", color: "#7a3a8a" } : { label: t ? "Gefährlich" : "Hazardous", color: "#6a1a2a" };
}
function zt(n, s) {
  const t = s === "de";
  return n < 3 ? { label: t ? "Niedrig" : "Low", color: "#4f9a3a" } : n < 6 ? { label: t ? "Mäßig" : "Moderate", color: "#d9a62a" } : n < 8 ? { label: t ? "Hoch" : "High", color: "#e0762a" } : n < 11 ? { label: t ? "Sehr hoch" : "Very high", color: "#c8382e" } : { label: t ? "Extrem" : "Extreme", color: "#7a3a8a" };
}
function Tt({ sky: n, day: s }) {
  const t = /* @__PURE__ */ e.jsx("circle", { cx: "11", cy: "11", r: "5", fill: "#f2b632", stroke: "#a8843c", strokeWidth: "0.8" }), a = /* @__PURE__ */ e.jsx("path", { d: "M14 4.5a6.5 6.5 0 1 0 5 9.5 5.2 5.2 0 0 1-5-9.5Z", fill: "#e8dcb4", stroke: "#a8843c", strokeWidth: "0.8" }), r = (i = 0, c = "#e6e2da") => /* @__PURE__ */ e.jsx("path", { d: `M8 ${20 + i}h11a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.4-1.6A3.8 3.8 0 0 0 8 ${20 + i}Z`, fill: c, stroke: "#8a8478", strokeWidth: "0.8" }), l = (i, c) => Array.from({ length: i }, (h, m) => /* @__PURE__ */ e.jsx("line", { x1: 9 + m * 4, y1: 22, x2: 8 + m * 4, y2: 25, stroke: c, strokeWidth: "1.4", strokeLinecap: "round" }, m)), o = (() => {
    switch (n) {
      case "clear":
        return s ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          t,
          [0, 45, 90, 135, 180, 225, 270, 315].map((i) => /* @__PURE__ */ e.jsx("line", { x1: "11", y1: "2.5", x2: "11", y2: "4.2", stroke: "#f2b632", strokeWidth: "1.4", strokeLinecap: "round", transform: `rotate(${i} 11 11)` }, i))
        ] }) : a;
      case "partly":
        return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          s ? t : a,
          r(2)
        ] });
      case "cloudy":
        return r(-2);
      case "fog":
        return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          r(-4),
          /* @__PURE__ */ e.jsx("path", { d: "M5 20h16M7 23h12", stroke: "#8a8478", strokeWidth: "1.4", strokeLinecap: "round" })
        ] });
      case "drizzle":
        return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          r(-3),
          l(3, "#6a9ac8")
        ] });
      case "rain":
        return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          r(-3, "#c9c4ba"),
          l(4, "#3f7ab8")
        ] });
      case "snow":
        return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          r(-3),
          [9, 13, 17].map((i) => /* @__PURE__ */ e.jsx("circle", { cx: i, cy: 23.5, r: "1.3", fill: "#fff", stroke: "#8aa4b8", strokeWidth: "0.6" }, i))
        ] });
      case "storm":
        return /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
          r(-3, "#a8a296"),
          /* @__PURE__ */ e.jsx("path", { d: "M14 18l-3 5h3l-2 4", stroke: "#e8b62a", strokeWidth: "1.6", fill: "none", strokeLinejoin: "round" })
        ] });
    }
  })();
  return /* @__PURE__ */ e.jsx("svg", { viewBox: "0 0 28 28", width: "34", height: "34", "aria-hidden": !0, children: o });
}
function Wt(n = 15e3) {
  const [s, t] = v.useState(() => /* @__PURE__ */ new Date());
  return v.useEffect(() => {
    const a = setInterval(() => t(/* @__PURE__ */ new Date()), n);
    return () => clearInterval(a);
  }, [n]), s;
}
function Bt() {
  const [n, s] = v.useState(null), [t, a] = v.useState(!1);
  return v.useEffect(() => {
    let r = !0;
    const l = () => Lt().then((i) => {
      r && (s(i), a(!1));
    }).catch(() => r && a(!0));
    l();
    const o = setInterval(l, It);
    return () => {
      r = !1, clearInterval(o);
    };
  }, []), { data: n, failed: t };
}
const Dt = { toronto: "tl", seoul: "tr", milan: "br" }, Pt = 600;
function Ot() {
  const { lang: n, t: s } = te(), t = Wt(), { data: a, failed: r } = Bt(), [l, o] = v.useState(null), [i, c] = v.useState(null);
  v.useEffect(() => {
    const g = i == null ? void 0 : i.parentElement, k = g == null ? void 0 : g.querySelector("svg.wheel");
    if (!g || !k) return;
    const f = () => {
      const y = k.getBoundingClientRect(), w = g.getBoundingClientRect(), $ = Math.min(y.width, y.height);
      o({ left: y.left - w.left + (y.width - $) / 2, top: y.top - w.top + (y.height - $) / 2, size: $ });
    };
    f();
    const u = new ResizeObserver(f);
    return u.observe(g), u.observe(k), () => u.disconnect();
  }, [i]);
  const h = n === "de" ? "de-DE" : "en-CA", m = !!l && l.size >= Pt, p = (g, k) => {
    const f = new Intl.DateTimeFormat(h, { hour: "2-digit", minute: "2-digit", timeZone: g.tz }).format(t), u = a == null ? void 0 : a[k], y = u ? Kt(u.code) : null, w = (u == null ? void 0 : u.aqi) != null ? Ft(u.aqi, n) : null, $ = u ? zt(Math.round(Math.max(u.uv ?? 0, u.uvMax)), n) : null, L = u ? `${g.name[n]} · ${s.world.feels} ${Math.round(u.feels)}° · ↑${Math.round(u.hi)}° ↓${Math.round(u.lo)}°` + (u.aqi != null && w ? ` · AQI ${Math.round(u.aqi)} (${w.label})` : "") + ($ ? ` · UV ${u.uv != null ? Math.round(u.uv) : "–"}, ${s.world.uvMax} ${Math.round(u.uvMax)} (${$.label})` : "") : g.name[n];
    return /* @__PURE__ */ e.jsxs("div", { className: `wx-city${m ? ` wx-${Dt[g.id]}` : ""}`, title: L, children: [
      /* @__PURE__ */ e.jsxs("div", { className: "wx-head", children: [
        /* @__PURE__ */ e.jsx("span", { className: "wx-name", children: g.name[n] }),
        /* @__PURE__ */ e.jsx("span", { className: "wx-time", children: f })
      ] }),
      u && y ? /* @__PURE__ */ e.jsxs(e.Fragment, { children: [
        /* @__PURE__ */ e.jsxs("div", { className: "wx-now", children: [
          /* @__PURE__ */ e.jsx(Tt, { sky: y, day: u.isDay }),
          /* @__PURE__ */ e.jsxs("span", { className: "wx-temp", children: [
            Math.round(u.temp),
            "°"
          ] }),
          /* @__PURE__ */ e.jsx("span", { className: "wx-sky", children: Nt[n][y] })
        ] }),
        /* @__PURE__ */ e.jsxs("div", { className: "wx-air", children: [
          w && u.aqi != null && /* @__PURE__ */ e.jsxs("span", { children: [
            /* @__PURE__ */ e.jsx("i", { style: { background: w.color } }),
            "AQI ",
            Math.round(u.aqi)
          ] }),
          $ && /* @__PURE__ */ e.jsxs("span", { children: [
            /* @__PURE__ */ e.jsx("i", { style: { background: $.color } }),
            "UV ",
            u.uv != null ? Math.round(u.uv) : "–"
          ] })
        ] })
      ] }) : /* @__PURE__ */ e.jsx("div", { className: "wx-air", children: r ? s.world.unavailable : s.world.loading })
    ] }, g.id);
  };
  return /* @__PURE__ */ e.jsx(
    "div",
    {
      ref: c,
      className: m ? "wx-box" : "wx-row",
      style: m && l ? { left: l.left, top: l.top, width: l.size, height: l.size } : void 0,
      "aria-label": s.world.title,
      role: "group",
      children: Ve.map(p)
    }
  );
}
const Q = Math.PI / 180, Et = 864e5, Gt = 2440588, Rt = 2451545, Ne = Q * 23.4397, Cn = (n) => n.valueOf() / Et - 0.5 + Gt - Rt, In = (n, s) => Math.atan2(Math.sin(n) * Math.cos(Ne) - Math.tan(s) * Math.sin(Ne), Math.cos(n)), An = (n, s) => Math.asin(Math.sin(s) * Math.cos(Ne) + Math.cos(s) * Math.sin(Ne) * Math.sin(n)), $n = (n, s, t) => Math.atan2(Math.sin(n), Math.cos(n) * Math.sin(s) - Math.tan(t) * Math.cos(s)), Ln = (n, s, t) => Math.asin(Math.sin(s) * Math.sin(t) + Math.cos(s) * Math.cos(t) * Math.cos(n)), Kn = (n, s) => Q * (280.16 + 360.9856235 * n) - s;
function Nn(n) {
  const s = Q * (357.5291 + 0.98560028 * n), t = Q * (1.9148 * Math.sin(s) + 0.02 * Math.sin(2 * s) + 3e-4 * Math.sin(3 * s)), a = s + t + Q * 102.9372 + Math.PI;
  return { dec: An(a, 0), ra: In(a, 0) };
}
function Zt(n) {
  const s = Q * (218.316 + 13.176396 * n), t = Q * (134.963 + 13.064993 * n), a = Q * (93.272 + 13.22935 * n), r = s + Q * 6.289 * Math.sin(t), l = Q * 5.128 * Math.sin(a);
  return { ra: In(r, l), dec: An(r, l), dist: 385001 - 20905 * Math.cos(t) };
}
function ln(n, s, t) {
  const a = Q * 79.38, r = Q * s, l = Cn(n), o = Nn(l), i = Kn(l, a) - o.ra;
  return { altitude: Ln(i, r, o.dec) / Q, azimuth: $n(i, r, o.dec) / Q };
}
function Fe(n, s, t) {
  const a = Q * 79.38, r = Q * s, l = Cn(n), o = Zt(l), i = Kn(l, a) - o.ra;
  let c = Ln(i, r, o.dec);
  c > 0 && (c += 2967e-7 / Math.tan(c + 312536e-8 / (c + 0.08901179)));
  const h = Math.atan2(Math.sin(i), Math.tan(r) * Math.cos(o.dec) - Math.sin(o.dec) * Math.cos(i)), m = Nn(l), p = 149598e3, g = Math.acos(Math.sin(m.dec) * Math.sin(o.dec) + Math.cos(m.dec) * Math.cos(o.dec) * Math.cos(m.ra - o.ra)), k = Math.atan2(p * Math.sin(g), o.dist - p * Math.cos(g)), f = Math.atan2(
    Math.cos(m.dec) * Math.sin(m.ra - o.ra),
    Math.sin(m.dec) * Math.cos(o.dec) - Math.cos(m.dec) * Math.sin(o.dec) * Math.cos(m.ra - o.ra)
  );
  return {
    altitude: c / Q,
    azimuth: $n(i, r, o.dec) / Q,
    fraction: (1 + Math.cos(k)) / 2,
    phase: 0.5 + 0.5 * k * (f < 0 ? -1 : 1) / Math.PI,
    // Measured from the zenith, eastward. Facing south, east is to the left,
    // so on screen that is counter-clockwise: negate for canvas rotation.
    limbAngle: -(f - h)
  };
}
function Ht(n) {
  const s = (n % 1 + 1) % 1;
  return s < 0.03 || s > 0.97 ? "new" : s < 0.22 ? "waxingCrescent" : s < 0.28 ? "firstQuarter" : s < 0.47 ? "waxingGibbous" : s < 0.53 ? "full" : s < 0.72 ? "waningGibbous" : s < 0.78 ? "lastQuarter" : "waningCrescent";
}
const ge = 43.65, Qt = -79.38, _t = 30, Vt = 15 * 60 * 1e3, Ut = `https://api.open-meteo.com/v1/forecast?latitude=${ge}&longitude=${Qt}&current=weather_code,cloud_cover,rain,showers,snowfall,wind_speed_10m,wind_direction_10m&timezone=auto`, cn = 446, M = 540, Ie = 493;
async function qt() {
  const n = await fetch(Ut);
  if (!n.ok) throw new Error(String(n.status));
  const s = (await n.json()).current;
  return {
    code: s.weather_code,
    cloud: s.cloud_cover,
    rain: (s.rain ?? 0) + (s.showers ?? 0),
    snow: s.snowfall ?? 0,
    windSpeed: s.wind_speed_10m,
    windDir: s.wind_direction_10m
  };
}
const A = (n) => [parseInt(n.slice(1, 3), 16), parseInt(n.slice(3, 5), 16), parseInt(n.slice(5, 7), 16)], J = (n, s, t) => [n[0] + (s[0] - n[0]) * t, n[1] + (s[1] - n[1]) * t, n[2] + (s[2] - n[2]) * t], ie = (n, s = 1) => `rgba(${n[0] | 0},${n[1] | 0},${n[2] | 0},${s})`, X = (n, s = 0, t = 1) => Math.max(s, Math.min(t, n)), de = [
  [-18, A("#070d22"), A("#121d3a")],
  [-10, A("#121c40"), A("#3a3560")],
  [-4, A("#2c3a72"), A("#c07068")],
  [1, A("#48609c"), A("#f0a46c")],
  [8, A("#5a88c6"), A("#f3cf9a")],
  [20, A("#4f8ed6"), A("#bcdaf0")],
  [60, A("#3f84d4"), A("#b0d4f0")]
];
function Jt(n) {
  if (n <= de[0][0]) return [de[0][1], de[0][2]];
  for (let t = 1; t < de.length; t++) {
    const [a, r, l] = de[t], [o, i, c] = de[t - 1];
    if (n <= a) {
      const h = (n - o) / (a - o);
      return [J(i, r, h), J(c, l, h)];
    }
  }
  const s = de[de.length - 1];
  return [s[1], s[2]];
}
function Yt(n) {
  return n <= 3 ? n <= 1 ? "clear" : "cloudy" : n === 45 || n === 48 ? "fog" : n >= 51 && n <= 57 ? "drizzle" : n >= 61 && n <= 67 || n >= 80 && n <= 82 ? "rain" : n >= 71 && n <= 77 || n === 85 || n === 86 ? "snow" : n >= 95 ? "storm" : "cloudy";
}
function Ze(n) {
  let s = n >>> 0;
  return () => {
    s = s + 1831565813 >>> 0;
    let t = s;
    return t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function un(n, s) {
  const t = n * Math.PI / 180, a = s * Math.PI / 180;
  return Math.atan2(Math.sin(t), Math.sin(a) * Math.cos(t));
}
const Xt = (n) => X(0.22 + (n + 4) / 5 * 0.78, 0.22, 1);
function es(n, s) {
  const t = Ze(s);
  return Array.from({ length: n }, (a, r) => {
    const l = 0.8 + t() * 0.7, o = Array.from({ length: 5 + Math.floor(t() * 4) }, (i, c) => ({
      dx: (c - 3) * 22 * l + (t() - 0.5) * 14,
      dy: -Math.abs((t() - 0.3) * 18 * l),
      r: (18 + t() * 16) * l
    }));
    return { x: -M + (r + t() * 0.7) / Math.max(1, n) * M * 2, y: -M + 40 + t() * (M * 1.4), s: l, puffs: o };
  });
}
const Ue = "#a8843c", ns = "#e8c878";
function ts(n, s) {
  n.fillStyle = "rgba(20,12,0,0.28)", n.beginPath(), n.ellipse(3, 6, s, s * 0.96, 0, 0, Math.PI * 2), n.fill();
}
function Fn(n, s) {
  n.fillStyle = "rgba(255,255,255,0.55)", n.beginPath(), n.ellipse(-s * 0.38, -s * 0.42, s * 0.32, s * 0.16, -0.6, 0, Math.PI * 2), n.fill(), n.fillStyle = "rgba(255,255,255,0.5)", n.beginPath(), n.arc(-s * 0.05, -s * 0.62, s * 0.07, 0, Math.PI * 2), n.fill();
}
function ss(n, s) {
  n.lineWidth = 3.4, n.strokeStyle = Ue, n.beginPath(), n.arc(0, 0, s, 0, Math.PI * 2), n.stroke(), n.lineWidth = 1.2, n.strokeStyle = ns, n.beginPath(), n.arc(0, 0, s - 0.6, Math.PI * 1.05, Math.PI * 1.65), n.stroke();
}
function as(n, s, t, a, r, l, o) {
  n.save(), n.translate(s, t), n.globalAlpha = l, n.save(), n.rotate(o);
  for (let c = 0; c < 16; c++) {
    const h = c % 2 === 0, m = c / 16 * Math.PI * 2, p = a + (h ? 22 : 12), g = h ? 0.16 : 0.12;
    n.beginPath(), n.moveTo(Math.cos(m - g) * (a + 3), Math.sin(m - g) * (a + 3)), n.lineTo(Math.cos(m) * p, Math.sin(m) * p), n.lineTo(Math.cos(m + g) * (a + 3), Math.sin(m + g) * (a + 3)), n.closePath(), n.fillStyle = ie(J(A("#f6c14a"), A("#f08a3c"), r * 0.8)), n.fill(), n.lineWidth = 1.6, n.strokeStyle = Ue, n.stroke();
  }
  n.restore(), ts(n, a);
  const i = n.createRadialGradient(-a * 0.3, -a * 0.35, a * 0.1, 0, 0, a);
  i.addColorStop(0, ie(J(A("#fff2b8"), A("#ffd08a"), r))), i.addColorStop(0.6, ie(J(A("#f8c548"), A("#f59a40"), r))), i.addColorStop(1, ie(J(A("#e8a020"), A("#d8642a"), r))), n.fillStyle = i, n.beginPath(), n.arc(0, 0, a, 0, Math.PI * 2), n.fill(), Fn(n, a), ss(n, a), n.restore();
}
const rs = [
  [0.32, -0.28, 0.17],
  [-0.12, 0.34, 0.13],
  [0.42, 0.3, 0.09],
  [-0.38, -0.05, 0.1],
  [0.05, -0.02, 0.07]
];
function is(n, s, t, a, r, l, o, i) {
  if (n.save(), n.translate(s, t), n.globalAlpha = o, i > 0) {
    const c = n.createRadialGradient(0, 0, a, 0, 0, a * 4);
    c.addColorStop(0, `rgba(240,232,205,${0.32 * i * Math.max(0.25, r)})`), c.addColorStop(1, "rgba(240,232,205,0)"), n.fillStyle = c, n.beginPath(), n.arc(0, 0, a * 4, 0, Math.PI * 2), n.fill();
  }
  if (n.fillStyle = "rgba(232,224,196,0.14)", n.beginPath(), n.arc(0, 0, a, 0, Math.PI * 2), n.fill(), n.lineWidth = 1, n.strokeStyle = "rgba(168,132,60,0.45)", n.stroke(), r > 0.02) {
    n.rotate(l);
    const c = a * (1 - 2 * r), h = () => {
      n.beginPath(), n.arc(0, 0, a, -Math.PI / 2, Math.PI / 2), n.ellipse(0, 0, Math.max(0.5, Math.abs(c)), a, 0, Math.PI / 2, -Math.PI / 2, c > 0), n.closePath();
    };
    n.save(), n.translate(2.5, 5), h(), n.fillStyle = "rgba(20,12,0,0.25)", n.fill(), n.restore(), h(), n.save(), n.clip(), n.rotate(-l);
    const m = n.createRadialGradient(-a * 0.3, -a * 0.35, a * 0.1, 0, 0, a);
    m.addColorStop(0, "#fffbea"), m.addColorStop(1, "#e8d9a6"), n.fillStyle = m, n.fillRect(-a, -a, a * 2, a * 2);
    for (const [p, g, k] of rs)
      n.fillStyle = "rgba(176,156,104,0.35)", n.beginPath(), n.arc(p * a, g * a, k * a, 0, Math.PI * 2), n.fill();
    Fn(n, a), n.restore(), h(), n.lineJoin = "round", n.lineWidth = 3, n.strokeStyle = Ue, n.stroke();
  }
  n.restore();
}
const dn = NaN, os = Date.now(), xe = () => new Date(Number.isNaN(dn) ? Date.now() : dn + (Date.now() - os));
function ls() {
  const [n, s] = v.useState(() => Fe(xe(), ge));
  return v.useEffect(() => {
    const t = setInterval(() => s(Fe(xe(), ge)), 6e5);
    return () => clearInterval(t);
  }, []), n;
}
function cs() {
  const n = v.useRef(null), s = v.useRef(null);
  return v.useEffect(() => {
    let t = !0;
    const a = () => qt().then((l) => t && (s.current = l)).catch(() => {
    });
    a();
    const r = setInterval(a, Vt);
    return () => {
      t = !1, clearInterval(r);
    };
  }, []), v.useEffect(() => {
    var Y;
    const t = n.current, a = t == null ? void 0 : t.parentElement;
    if (!t || !a) return;
    const r = t.getContext("2d");
    if (!r) return;
    const l = !!((Y = window.matchMedia) != null && Y.call(window, "(prefers-reduced-motion: reduce)").matches);
    let o = 600, i = 1;
    const c = () => {
      const F = a.querySelector("svg.wheel");
      if (!F) return;
      const O = F.getBoundingClientRect(), Z = a.getBoundingClientRect();
      i = Math.min(window.devicePixelRatio || 1, 2), o = Math.max(100, Math.round(Math.min(O.width, O.height))), t.style.left = `${O.left - Z.left + (O.width - o) / 2}px`, t.style.top = `${O.top - Z.top + (O.height - o) / 2}px`, t.style.width = t.style.height = `${o}px`, t.width = t.height = Math.round(o * i);
    };
    c();
    const h = new ResizeObserver(c);
    h.observe(a);
    const m = a.querySelector("svg.wheel");
    m && h.observe(m);
    const p = Ze(7), g = Array.from({ length: 160 }, () => {
      const F = p() * Math.PI * 2, O = cn + 8 + p() * (M - cn - 12);
      return { x: Math.cos(F) * O, y: Math.sin(F) * O, r: 0.8 + p() * 1.6, p: p() * 6.28 };
    }), k = Ze(11), f = Array.from({ length: 360 }, () => ({ x: k(), y: k(), v: 0.8 + k() * 0.4, p: k() * 6.28 }));
    let u = [], y = -1, w = 0, $ = performance.now() + 8e3, L = null, G = performance.now() + 4e4 + Math.random() * 9e4, b = { at: -1 / 0, sun: ln(xe(), ge), moon: Fe(xe(), ge) }, C = 0, B = 0, T = performance.now();
    const I = (F) => {
      if (C = requestAnimationFrame(I), F - B < 1e3 / (l ? 0.02 : _t)) return;
      const O = Math.min(0.1, (F - T) / 1e3);
      B = F, T = F;
      const Z = l ? 0 : F / 1e3;
      F - b.at > 3e4 && (b = { at: F, sun: ln(xe(), ge), moon: Fe(xe(), ge) });
      const { sun: E, moon: Te } = b, H = s.current, _ = H ? Yt(H.code) : "clear", ee = H ? X(H.cloud / 100) : 0, le = _ === "rain" || _ === "drizzle" || _ === "snow" || _ === "storm", ce = X(ee * (le ? 0.97 : _ === "fog" ? 0.9 : 0.6)), x = X((-E.altitude - 3) / 12), ne = o * i / (M * 2);
      r.setTransform(ne, 0, 0, ne, o * i / 2, o * i / 2), r.clearRect(-M, -M, M * 2, M * 2), r.save(), r.beginPath(), r.arc(0, 0, M, 0, Math.PI * 2), r.clip();
      let [he, be] = Jt(E.altitude);
      const Me = x > 0.5 ? [A("#15171c"), A("#272a30")] : [A("#979ca2"), A("#c9cbcd")];
      he = J(he, J(Me[0], he, x * 0.3), ce), be = J(be, J(Me[1], be, x * 0.3), ce);
      const Wn = J(be, A("#1a1712"), 0.55), Se = r.createLinearGradient(0, -M, 0, M);
      Se.addColorStop(0, ie(he)), Se.addColorStop(0.5, ie(be)), Se.addColorStop(1, ie(Wn)), r.fillStyle = Se, r.fillRect(-M, -M, M * 2, M * 2);
      const We = x * (1 - ee) ** 1.5;
      if (We > 0.02) {
        r.fillStyle = "#fff8e8";
        for (const K of g) {
          const z = X(-K.y / 200 + 0.4);
          r.globalAlpha = We * z * (0.6 + 0.4 * Math.sin(Z * 0.8 + K.p * 3)), r.beginPath(), r.arc(K.x, K.y, K.r, 0, Math.PI * 2), r.fill();
        }
        if (r.globalAlpha = 1, !l && We > 0.5 && F > G && (L = { t0: F, a: -Math.PI * (0.25 + Math.random() * 0.5) }, G = F + 6e4 + Math.random() * 12e4), L) {
          const K = (F - L.t0) / 1200;
          if (K >= 1) L = null;
          else {
            const z = L.a + K * 0.18, D = Math.cos(z) * 500, W = Math.sin(z) * 500, P = Math.cos(z - 0.1) * 500, R = Math.sin(z - 0.1) * 500, se = r.createLinearGradient(P, R, D, W);
            se.addColorStop(0, "rgba(255,248,232,0)"), se.addColorStop(1, `rgba(255,248,232,${0.85 * Math.sin(Math.PI * K)})`), r.strokeStyle = se, r.lineWidth = 2, r.beginPath(), r.moveTo(P, R), r.lineTo(D, W), r.stroke();
          }
        }
      }
      {
        const K = un(E.altitude, E.azimuth), z = Math.cos(K) * Ie, D = -Math.sin(K) * Ie, W = Xt(E.altitude) * (E.altitude > 0 ? 1 - ee * 0.8 : 1), P = X(1 - E.altitude / 15), R = J(A("#fff4d0"), A("#ffb070"), P);
        if (E.altitude > -4) {
          const ke = r.createRadialGradient(z, D, 20, z, D, 130);
          ke.addColorStop(0, ie(R, 0.55 * W)), ke.addColorStop(1, ie(R, 0)), r.fillStyle = ke, r.beginPath(), r.arc(z, D, 130, 0, Math.PI * 2), r.fill();
        }
        const se = E.altitude > 0 ? 1 : X(0.4 + (E.altitude + 4) / 4 * 0.6, 0.4, 1);
        as(r, z, D, 26, P, se, l ? 0 : Z * 0.04);
      }
      {
        const K = un(E.altitude, E.azimuth) + Math.PI, z = Math.cos(K) * Ie, D = -Math.sin(K) * Ie, W = Math.sin(K), P = W > 0 ? 1 : X(0.4 + (W + 0.07) * 8.5, 0.4, 1), R = Math.atan2(-D, -z);
        is(r, z, D, 24, Te.fraction, R, P, W > 0 ? x * (1 - ee) : 0);
      }
      const Ce = H ? Math.round(ee * 14) + (le ? 3 : 0) : 0;
      if (Ce !== y && (u = es(Ce, 3 + Ce), y = Ce), u.length && H) {
        const K = Math.sin(H.windDir * Math.PI / 180) * X(H.windSpeed, 4, 60) * 0.35, z = J(A("#ffffff"), A("#9aa2ac"), ce), D = J(A("#3a4256"), A("#1c2028"), ce), W = X(1 - Math.abs(E.altitude - 2) / 8) * (1 - ce), P = J(J(z, D, x), A("#f0a07a"), W * 0.45);
        r.fillStyle = ie(P, 0.6 + ce * 0.3);
        for (const R of u) {
          R.x += K * O * (0.8 + R.s * 0.3), R.x > M + 150 && (R.x = -M - 150), R.x < -M - 150 && (R.x = M + 150);
          for (const se of R.puffs)
            r.beginPath(), r.arc(R.x + se.dx, R.y + se.dy, se.r, 0, Math.PI * 2), r.fill();
        }
      }
      if (_ === "storm" && !l) {
        F > $ && (w = F, $ = F + 12e3 + Math.random() * 25e3);
        const K = (F - w) / 1e3, z = K < 0.6 ? Math.max(0, Math.sin(K * 18)) * (1 - K / 0.6) : 0;
        z > 0 && (r.fillStyle = `rgba(235,235,255,${0.2 * z})`, r.fillRect(-M, -M, M * 2, M * 2));
      }
      if (_ === "fog") {
        const K = x > 0.5 ? "120,128,140" : "226,228,230";
        for (let z = 0; z < 5; z++) {
          const D = -M + 90 + z * 200, W = Z * (6 + z * 3) % (M * 2) - M, P = r.createLinearGradient(0, D - 60, 0, D + 60);
          P.addColorStop(0, `rgba(${K},0)`), P.addColorStop(0.5, `rgba(${K},0.5)`), P.addColorStop(1, `rgba(${K},0)`), r.fillStyle = P, r.fillRect(W - M * 2, D - 60, M * 4, 120);
        }
      }
      if (H && (_ === "rain" || _ === "drizzle" || _ === "storm")) {
        const K = _ === "drizzle" ? 90 : Math.round(X(80 + H.rain * 70, 100, 360)), z = Math.sin(H.windDir * Math.PI / 180) * X(H.windSpeed, 0, 50) * 0.01, D = _ === "drizzle" ? 10 : 24;
        r.strokeStyle = x > 0.5 ? "rgba(175,190,215,0.7)" : "rgba(235,242,250,0.8)", r.lineWidth = _ === "drizzle" ? 1.6 : 2.4, r.beginPath();
        for (let W = 0; W < K; W++) {
          const P = f[W];
          P.y += O * P.v * (_ === "drizzle" ? 0.35 : 0.8), P.y > 1 && (P.y -= 1);
          const R = ((P.x + P.y * z) % 1 + 1) % 1, se = -M + R * M * 2, ke = -M + P.y * (M * 2 + D) - D;
          r.moveTo(se, ke), r.lineTo(se + z * D * 2, ke + D);
        }
        r.stroke();
      }
      if (H && _ === "snow") {
        const K = Math.round(X(100 + H.snow * 150, 100, 360)), z = Math.sin(H.windDir * Math.PI / 180) * X(H.windSpeed, 0, 40) * 4e-3;
        r.fillStyle = "rgba(255,255,255,0.9)";
        for (let D = 0; D < K; D++) {
          const W = f[D];
          W.y += O * W.v * 0.06, W.y > 1 && (W.y -= 1);
          const P = ((W.x + W.y * z + Math.sin(Z * 0.6 + W.p) * 0.01) % 1 + 1) % 1;
          r.beginPath(), r.arc(-M + P * M * 2, -M + W.y * M * 2, 2.6 + W.v * 2.4, 0, Math.PI * 2), r.fill();
        }
      }
      r.restore(), r.save(), r.globalCompositeOperation = "destination-out";
      const Be = r.createRadialGradient(0, 0, M - 46, 0, 0, M);
      Be.addColorStop(0, "rgba(0,0,0,0)"), Be.addColorStop(1, "rgba(0,0,0,1)"), r.fillStyle = Be, r.fillRect(-M, -M, M * 2, M * 2), r.restore();
    };
    return C = requestAnimationFrame(I), () => {
      cancelAnimationFrame(C), h.disconnect();
    };
  }, []), /* @__PURE__ */ e.jsx("canvas", { ref: n, className: "sky-halo", "aria-hidden": !0 });
}
const zn = "campfire-season-theme";
function Tn() {
  try {
    const n = localStorage.getItem(zn);
    if (n === "light" || n === "dark") return n;
  } catch {
  }
  return "dark";
}
function us(n, s = 900) {
  const [t, a] = v.useState(n), r = v.useRef(n);
  return v.useEffect(() => {
    const l = r.current, o = n - l;
    if (Math.abs(o) < 0.01) return;
    const i = performance.now();
    let c = 0;
    const h = (m) => {
      const p = Math.min(1, (m - i) / s), g = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      r.current = l + o * g, a(r.current), p < 1 && (c = requestAnimationFrame(h));
    };
    return c = requestAnimationFrame(h), () => cancelAnimationFrame(c);
  }, [n, s]), t;
}
function ds({ root: n }) {
  var ce;
  const s = (/* @__PURE__ */ new Date()).getMonth(), [t, a] = v.useState(s), [r, l] = v.useState(-Oe(s)), o = us(r), [i, c] = v.useState(null), [h, m] = v.useState(null), [p, g] = v.useState(null), [k, f] = v.useState(!0), [u, y] = v.useState(!0), [w, $] = v.useState(!0), [L, G] = v.useState("all"), [b, C] = v.useState(Tn), B = v.useMemo(() => gn("en"), []), T = ls(), { t: I } = B;
  v.useEffect(() => {
    n.dataset.theme = b;
    try {
      localStorage.setItem(zn, b);
    } catch {
    }
  }, [n, b]);
  const Y = v.useCallback((x) => {
    const ne = (x % 12 + 12) % 12;
    a(ne), l((he) => {
      const Me = ((-Oe(ne) - he) % 360 + 540) % 360 - 180;
      return he + Me;
    });
  }, []), F = (x) => {
    if (!(x.target instanceof HTMLElement && ["INPUT", "TEXTAREA"].includes(x.target.tagName))) {
      if (x.key === "ArrowRight") Y(t + 1);
      else if (x.key === "ArrowLeft") Y(t - 1);
      else if (x.key === "Escape") m(null);
      else return;
      x.preventDefault();
    }
  }, O = v.useMemo(
    () => new Set(
      pe.filter((x) => !(x.origin === "local" && !k || x.origin === "import" && !u || x.origin === "yearround" && !w || L === "fruit" && x.kind !== "fruit" || L === "veg" && x.kind !== "veg")).map((x) => x.id)
    ),
    [k, u, w, L]
  ), Z = v.useMemo(() => {
    var x;
    return !!((x = window.matchMedia) != null && x.call(window, "(hover: hover)").matches);
  }, []), E = v.useCallback(
    (x, ne) => {
      Z && (c(x), g(ne ? { x: ne.clientX, y: ne.clientY } : null));
    },
    [Z]
  ), Te = v.useCallback((x) => g({ x: x.clientX, y: x.clientY }), []), H = v.useCallback(() => {
    c(null), g(null);
  }, []), _ = v.useCallback((x) => m((ne) => (ne == null ? void 0 : ne.id) === x.id ? null : x), []), ee = i ?? h, le = i ? we(i, t) : null;
  return /* @__PURE__ */ e.jsx(Vn, { value: B, children: /* @__PURE__ */ e.jsx(tt, { children: /* @__PURE__ */ e.jsxs("div", { className: "app", tabIndex: 0, onKeyDown: F, children: [
    /* @__PURE__ */ e.jsx(et, {}),
    /* @__PURE__ */ e.jsxs("header", { className: "top", children: [
      /* @__PURE__ */ e.jsx("div", { className: "brand", children: /* @__PURE__ */ e.jsx("h1", { children: I.title }) }),
      /* @__PURE__ */ e.jsxs("div", { className: "month-nav", children: [
        /* @__PURE__ */ e.jsx("button", { onClick: () => Y(t - 1), "aria-label": I.prevMonth, children: "‹" }),
        /* @__PURE__ */ e.jsx("span", { className: "month-name", children: B.months[t] }),
        /* @__PURE__ */ e.jsx("button", { onClick: () => Y(t + 1), "aria-label": I.nextMonth, children: "›" }),
        t !== s && /* @__PURE__ */ e.jsx("button", { className: "today", onClick: () => Y(s), children: I.today })
      ] }),
      /* @__PURE__ */ e.jsxs("div", { className: "filters", children: [
        /* @__PURE__ */ e.jsxs("button", { className: `toggle gold${k ? " on" : ""}`, onClick: () => f((x) => !x), children: [
          /* @__PURE__ */ e.jsx("span", { className: "dot" }),
          " ",
          I.ontario
        ] }),
        /* @__PURE__ */ e.jsxs("button", { className: `toggle copper${u ? " on" : ""}`, onClick: () => y((x) => !x), children: [
          /* @__PURE__ */ e.jsx("span", { className: "dot" }),
          " ",
          I.imported
        ] }),
        /* @__PURE__ */ e.jsxs("button", { className: `toggle silver${w ? " on" : ""}`, onClick: () => $((x) => !x), children: [
          /* @__PURE__ */ e.jsx("span", { className: "dot" }),
          " ",
          I.allYear
        ] }),
        /* @__PURE__ */ e.jsx(
          "button",
          {
            className: "theme-toggle",
            onClick: () => C((x) => x === "dark" ? "light" : "dark"),
            "aria-label": b === "dark" ? I.toLight : I.toDark,
            title: b === "dark" ? I.toLight : I.toDark,
            children: b === "dark" ? /* @__PURE__ */ e.jsxs("svg", { viewBox: "0 0 24 24", width: "16", height: "16", "aria-hidden": !0, children: [
              /* @__PURE__ */ e.jsx("circle", { cx: "12", cy: "12", r: "4.5", fill: "currentColor" }),
              [0, 45, 90, 135, 180, 225, 270, 315].map((x) => /* @__PURE__ */ e.jsx("line", { x1: "12", y1: "2.5", x2: "12", y2: "5", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", transform: `rotate(${x} 12 12)` }, x))
            ] }) : /* @__PURE__ */ e.jsx("svg", { viewBox: "0 0 24 24", width: "16", height: "16", "aria-hidden": !0, children: /* @__PURE__ */ e.jsx("path", { d: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z", fill: "currentColor" }) })
          }
        ),
        /* @__PURE__ */ e.jsx("div", { className: "seg", children: ["all", "fruit", "veg"].map((x) => /* @__PURE__ */ e.jsx("button", { className: L === x ? "on" : "", onClick: () => G(x), children: x === "all" ? I.all : x === "fruit" ? I.fruit : I.veg }, x)) })
      ] })
    ] }),
    /* @__PURE__ */ e.jsxs("main", { className: "main cf-season-main", children: [
      /* @__PURE__ */ e.jsxs("div", { className: "wheel-wrap", children: [
        /* @__PURE__ */ e.jsx(cs, {}),
        /* @__PURE__ */ e.jsx(
          ut,
          {
            month: t,
            rot: o,
            visible: O,
            focusId: (ee == null ? void 0 : ee.id) ?? null,
            onHover: E,
            onMove: Te,
            onLeave: H,
            onPick: _,
            onMonth: Y,
            dark: b === "dark"
          }
        ),
        /* @__PURE__ */ e.jsx(Ot, {}),
        /* @__PURE__ */ e.jsxs("div", { className: "legend", children: [
          /* @__PURE__ */ e.jsxs("span", { children: [
            /* @__PURE__ */ e.jsx("i", { className: "sw gold" }),
            " ",
            I.legend.outer
          ] }),
          /* @__PURE__ */ e.jsxs("span", { children: [
            /* @__PURE__ */ e.jsx("i", { className: "sw copper" }),
            " ",
            I.legend.middle
          ] }),
          /* @__PURE__ */ e.jsxs("span", { children: [
            /* @__PURE__ */ e.jsx("i", { className: "sw silver" }),
            " ",
            I.legend.inner
          ] }),
          /* @__PURE__ */ e.jsxs("span", { children: [
            /* @__PURE__ */ e.jsx("i", { className: "sw glow" }),
            " ",
            I.legend.glow
          ] }),
          /* @__PURE__ */ e.jsxs("span", { children: [
            /* @__PURE__ */ e.jsx("i", { className: "sw faded" }),
            " ",
            I.legend.faded
          ] }),
          /* @__PURE__ */ e.jsxs("span", { className: "legend-moon", title: I.moonHelp, children: [
            /* @__PURE__ */ e.jsx("i", { className: "sw moon" }),
            " ",
            I.moonPhase[Ht(T.phase)],
            " · ",
            Math.round(T.fraction * 100),
            " %"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ e.jsx(Ct, { item: ee, pinned: !!h && (ee == null ? void 0 : ee.id) === h.id, month: t, visible: O, onPick: (x) => m(x), onClose: () => m(null) })
    ] }),
    i && p && le && /* @__PURE__ */ e.jsxs("div", { className: "tooltip", style: { left: p.x + 16, top: p.y + 16 }, children: [
      /* @__PURE__ */ e.jsx("strong", { children: B.item(i).name }),
      /* @__PURE__ */ e.jsx("span", { className: `pill ${le.status}`, children: I.status[le.status] }),
      /* @__PURE__ */ e.jsxs("span", { className: "tip-sub", children: [
        ((ce = B.item(i).sources[i.sources.indexOf(le.source)]) == null ? void 0 : ce.region) ?? le.source.region,
        " · ",
        B.range(le.source.months)
      ] }),
      /* @__PURE__ */ e.jsx("span", { className: "tip-hint", children: (h == null ? void 0 : h.id) === i.id ? I.clickUnpin : I.clickPin })
    ] })
  ] }) }) });
}
function ms(n) {
  const s = document.createElement("div");
  s.className = "season-root cf-toronto cf-season", s.dataset.theme = Tn(), n.append(s);
  const t = En(s);
  return t.render(/* @__PURE__ */ e.jsx(ds, { root: s })), () => {
    t.unmount(), s.remove();
  };
}
export {
  ms as mount
};
