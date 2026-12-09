import { P as D, r as w, j as B } from "./campfire-C2P1RHvB.js";
const f = { peak: 3, season: 2, storage: 1, off: 0 };
function W(e, n) {
  var r, a;
  return (r = e.peak) != null && r.includes(n) ? "peak" : e.months.includes(n) ? "season" : (a = e.storage) != null && a.includes(n) ? "storage" : "off";
}
function L(e, n) {
  let r = { status: "off", source: e.sources[0] };
  for (const a of e.sources) {
    const t = W(a, n);
    f[t] > f[r.status] && (r = { status: t, source: a });
  }
  return e.origin === "yearround" && r.status === "off" && (r.status = "season"), r;
}
function x(e, n) {
  for (let r = 1; r < 12; r++) {
    const a = L(e, (n + r) % 12).status;
    if (a === "peak" || a === "season") return r;
  }
  return null;
}
function J(e) {
  return e === 11 || e <= 1 ? "winter" : e <= 4 ? "spring" : e <= 7 ? "summer" : "autumn";
}
function G(e) {
  const n = new Set(e);
  if (n.size === 12) return [[0, 12]];
  const r = [];
  for (const a of n) {
    if (n.has((a + 11) % 12)) continue;
    let t = 1;
    for (; n.has((a + t) % 12); ) t++;
    r.push([a, t]);
  }
  return r;
}
const i = (e) => [{ region: "Ontario", note: e }], g = (e) => [{ region: "Ontario (Leamington)", note: e }], O = {
  maple: {
    name: "Ahornsirup",
    blurb: "Die allererste Ernte des Jahres in Ontario, gezapft, solange die Nächte noch frieren.",
    pick: "Golden/Delicate zum Beträufeln, Amber für alles, Dark/Robust zum Backen.",
    keep: "Nach dem Öffnen kühl lagern. Ungeöffnet jahrelang haltbar.",
    sources: i("Zuckerbusch-Saison: frischer Sirup und Ahornfeste nördlich der Stadt.")
  },
  ramps: {
    name: "Wilder Lauch (Ramps)",
    blurb: "Würziges, knoblauchiges Frühlingsgrün. Kaum da, schon wieder vorbei.",
    pick: "Frische Blätter, feste weiße Zwiebelchen, nichts Schleimiges.",
    keep: "In ein feuchtes Tuch gewickelt in den Kühlschrank. Innerhalb von 3 Tagen verbrauchen.",
    sources: i("In den Wäldern Ontarios gesammelt, nur wenige Wochen lang.")
  },
  rhubarb: {
    name: "Rhabarber",
    blurb: "Säuerliche rosa Stangen: Die Kuchensaison beginnt.",
    pick: "Knackige, glänzende Stangen. Röter ist hübscher, aber nicht unbedingt süßer.",
    keep: "Eingewickelt bis zu einer Woche im Kühlschrank. Klein geschnitten lässt er sich perfekt einfrieren.",
    sources: i("Getriebener Rhabarber kommt früher, ab März.")
  },
  fiddleheads: {
    name: "Farnspitzen (Fiddleheads)",
    blurb: "Fest eingerollte Farntriebe, grasig im Geschmack, ein wenig wie Spargel.",
    pick: "Fest eingerollte, leuchtend grüne Spiralen mit etwas brauner, papierartiger Hülle.",
    keep: "Laut Health Canada 15 Minuten kochen oder 10–12 Minuten dämpfen und das Kochwasser wegschütten. Niemals roh essen.",
    sources: i("Triebe des Straußenfarns, etwa drei Wochen lang gesammelt.")
  },
  asparagus: {
    name: "Spargel",
    blurb: "Das Aushängeschild des Frühlings in Ontario. Lokaler Spargel ist süßer und knackiger als Importware.",
    pick: "Geschlossene Spitzen, feuchte Schnittenden, Stangen, die sauber brechen.",
    keep: "Aufrecht in ein Glas mit etwas Wasser in den Kühlschrank stellen.",
    sources: i("Spargel aus Ontario wird etwa 6–8 Wochen lang täglich geerntet.")
  },
  strawberries: {
    name: "Erdbeeren",
    blurb: "Klein, durch und durch rot und kein Vergleich zu den Winterschalen.",
    pick: "Tiefrot bis zum Kelch, duftend, keine weißen Spitzen.",
    keep: "Erst kurz vor dem Essen waschen. Innerhalb von 2 Tagen essen.",
    sources: i("Einmaltragende Sorten haben im Juni Hochsaison. Immertragende Sorten liefern bis in den Oktober.")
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
    sources: i("Süß- und Sauerkirschen aus Niagara. Sauerkirschen sind die Kuchenkirschen.")
  },
  raspberries: {
    name: "Himbeeren",
    blurb: "Zart und flüchtig. Die lokalen schmecken wirklich nach Himbeere.",
    pick: "Trocken, prall, keine Saftflecken am Schalenboden.",
    keep: "In einer Lage auf einem Tuch, am selben oder nächsten Tag essen.",
    sources: i("Sommerernte im Juli, Herbsthimbeeren bis in den Oktober.")
  },
  blueberries: {
    name: "Heidelbeeren",
    blurb: "Wilde Heidelbeeren aus Ontario sind winzig und intensiv. Ideal zum Backen.",
    pick: "Silbrig bereift, fest, keine rot-grünen dabei.",
    keep: "Ungewaschen etwa eine Woche im Kühlschrank. Flach auf einem Blech einfrieren.",
    sources: i("Kulturheidelbeeren und winzige wilde Heidelbeeren aus dem Norden.")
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
    sources: i("Freiland- und alte Sorten. Roma-Tomaten im September: Zeit zum Soße-Einkochen.")
  },
  peaches: {
    name: "Pfirsiche",
    blurb: "Pfirsiche aus Niagara im August sind ein erstklassiger Grund, hier zu leben.",
    pick: "Goldene Grundfarbe, duftend, an der Schulter leicht nachgebend.",
    keep: "Bei Zimmertemperatur nachreifen lassen, dann ein bis zwei Tage in den Kühlschrank.",
    sources: i("Pfirsiche aus Niagara. Zuerst Redhaven, dann steinlösende Sorten.")
  },
  plums: {
    name: "Pflaumen",
    blurb: "Blaue Zwetschgen ergeben die besten Kuchen im Spätsommer.",
    pick: "Bereift, leicht nachgebend, schwer für ihre Größe.",
    keep: "Bei Zimmertemperatur nachreifen, im Kühlschrank halten.",
    sources: i("Darunter italienische Zwetschgen, ideal zum Backen.")
  },
  pears: {
    name: "Birnen",
    blurb: "Bartlett im Spätsommer, berostete Bosc bis in den Herbst.",
    pick: "Am Hals prüfen: reif, wenn er auf Druck nachgibt.",
    keep: "Bei Zimmertemperatur nachreifen. Birnen reifen von innen nach außen.",
    sources: i("Zuerst Bartlett (Williams Christ), dann Bosc.")
  },
  apples: {
    name: "Äpfel",
    blurb: "Im Herbst frisch gepflückte Äpfel aus Ontario, den ganzen Winter gute Lageräpfel.",
    pick: "Fest, keine weichen Stellen. Jede Woche eine neue Sorte probieren.",
    keep: "Im Kühlschrank wochenlang knackig. Getrennt von anderem Obst und Gemüse lagern.",
    sources: i("Honeycrisp, McIntosh, Ambrosia und Northern Spy für Kuchen.")
  },
  grapes: {
    name: "Concord-Trauben",
    blurb: "Lose Haut, parfümiert, schmeckt wie Traubengelee schmecken sollte. Nur wenige Wochen lang.",
    pick: "Duftend, prall, noch an der Rispe.",
    keep: "Ungewaschen etwa eine Woche im Kühlschrank.",
    sources: i("Concord- und Coronation-Trauben aus Niagara reifen ab September; andere Trauben aus Ontario gibt es schon ab August.")
  },
  garlic: {
    name: "Knoblauch",
    blurb: "Hardneck-Knoblauch aus Ontario ist scharf und großzehig. Im Juni kommen zuerst die Blütenstängel.",
    pick: "Feste, schwere Knollen ohne Austrieb.",
    keep: "Kühl, trocken und dunkel. Nicht im Kühlschrank.",
    sources: i("Blütenstängel im Juni, frische Knollen ab Juli.")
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
    sources: i("Auf Märkten nach violettem und orangem Blumenkohl und Romanesco suchen.")
  },
  kale: {
    name: "Grünkohl",
    blurb: "Frost macht Grünkohl süß, der beste kommt also im Spätherbst.",
    pick: "Knackige Blätter, klein bis mittelgroß.",
    keep: "In einem Beutel etwa eine Woche im Kühlschrank.",
    sources: i("Nach dem ersten Frost süßer.")
  },
  carrots: {
    name: "Karotten",
    blurb: "Im Sommer Bundkarotten mit Grün, den ganzen Winter süße Lagerkarotten.",
    pick: "Fest, glatt, frisches Grün, falls noch dran.",
    keep: "Grün abdrehen, im Beutel in den Kühlschrank. Hält wochenlang.",
    sources: i("Karotten aus dem Holland Marsh werden bis ins Frühjahr eingelagert.")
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
    sources: i("Winzige Frühkartoffeln im Juli. Haupternte im Herbst.")
  },
  onions: {
    name: "Zwiebeln",
    blurb: "Im Spätsommer frische süße Zwiebeln, den Großteil des Jahres getrocknete Lagerzwiebeln.",
    pick: "Trockene, papierartige Schale, fester Hals.",
    keep: "Kühl, dunkel, luftig. Getrennt von Kartoffeln.",
    sources: i("Zwiebeln aus dem Holland Marsh werden getrocknet und fast das ganze Jahr gelagert.")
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
    sources: i("Angebaut im Norfolk County und für den Winter nachgereift.")
  },
  pumpkin: {
    name: "Kürbisse",
    blurb: "Schnitzkürbisse für Oktober, kleine Kuchenkürbisse zum Essen.",
    pick: "Schwer, harte Schale, trockener intakter Stiel.",
    keep: "Ganz, kühl und trocken monatelang haltbar.",
    sources: i("Zum Kochen die kleinen Zucker- oder Kuchenkürbisse nehmen.")
  },
  squash: {
    name: "Winterkürbis",
    blurb: "Butternut, Delicata und Kabocha. Günstig, süß und monatelang haltbar.",
    pick: "Matte Schale, schwer, keine weichen Stellen.",
    keep: "1–3 Monate bei Zimmertemperatur.",
    sources: i("Butternut, Eichel-, Delicata-, Kabocha- und Spaghettikürbis.")
  },
  brussels: {
    name: "Rosenkohl",
    blurb: "Im Spätherbst am Stängel kaufen. So bleibt er frischer und sieht toll aus.",
    pick: "Kleine, feste, leuchtend grüne Röschen.",
    keep: "Ungewaschen bis zu einer Woche im Kühlschrank, am Stängel länger.",
    sources: i("Im Herbst oft am Stängel verkauft. Nach Frost süßer.")
  },
  cranberries: {
    name: "Cranberrys",
    blurb: "Cranberrys aus Muskoka kommen zu Thanksgiving. Ein paar Beutel für den Winter einfrieren.",
    pick: "Leuchtende, harte Beeren, die springen.",
    keep: "Einen Monat im Kühlschrank, ein Jahr im Gefrierfach.",
    sources: i("In den Mooren von Muskoka geerntet, mit dem Höhepunkt um Thanksgiving.")
  },
  cabbage: {
    name: "Kohl",
    blurb: "Der Herbst ist Kimchi- und Sauerkrautzeit. Chinakohl und Weißkohl sind jetzt am günstigsten.",
    pick: "Schwer für seine Größe, feste Blätter.",
    keep: "Wochenlang im Kühlschrank. Äußere Blätter nach Bedarf abziehen.",
    sources: i("Weiß-, Rot-, Wirsing- und Chinakohl für die Kimchi-Saison.")
  },
  parsnips: {
    name: "Pastinaken",
    blurb: "Frost verwandelt Stärke in Zucker. Mit Honig rösten.",
    pick: "Mittelgroß, fest, keine holzigen Riesen.",
    keep: "Im Beutel wochenlang im Kühlschrank.",
    sources: i("Überwinterte, im April gegrabene Pastinaken sind die süßesten.")
  },
  mushrooms: {
    name: "Pilze",
    blurb: "Jeden Monat lokal gezüchtet. Auch nach Kräuterseitlingen und Shiitake Ausschau halten.",
    pick: "Trocken und fest, bei Champignons geschlossene Hüte.",
    keep: "In einer Papiertüte im Kühlschrank, nie in Plastik.",
    sources: i("Pilzfarmen in Ontario produzieren ganzjährig. Wilde Pfifferlinge und Morcheln gibt es saisonal.")
  },
  cucumbers: {
    name: "Gewächshausgurken",
    blurb: "Leamington hat die größte Ansammlung von Gewächshäusern in Nordamerika.",
    pick: "Von Ende zu Ende fest, keine weichen Spitzen.",
    keep: "Eingewickelt im wärmsten Teil des Kühlschranks.",
    sources: g("Gewächshäuser in Leamington. Am besten von Frühling bis Herbst.")
  },
  peppers: {
    name: "Gewächshauspaprika",
    blurb: "Süße Paprika aus Leamington. Im Spätsommer kommen Freilandpaprika zum Rösten dazu.",
    pick: "Glänzend, schwer, straffe Haut.",
    keep: "Etwa eine Woche im Gemüsefach.",
    sources: g("Von Juli bis Oktober kommen Freilandpaprika dazu.")
  },
  vinetomatoes: {
    name: "Rispentomaten",
    blurb: "Die verlässliche Wintertomate. Ganz ordentlich, aber von Juli bis Oktober gewinnen die Freilandtomaten.",
    pick: "Duftende Rispen, tiefe Farbe.",
    keep: "Auf der Arbeitsfläche, nie im Kühlschrank.",
    sources: g()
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
    sources: i("Grüne Bohnen und gelbe Wachsbohnen.")
  },
  radishes: {
    name: "Radieschen",
    blurb: "Scharfe Frühlingsradieschen gehören zu den ersten Feldfrüchten des Jahres.",
    pick: "Feste, glatte Knollen mit frischem Grün.",
    keep: "Grün abschneiden, dann in einer Tüte im Kühlschrank, eine Woche und länger.",
    sources: i()
  },
  spinach: {
    name: "Spinat",
    blurb: "Zarter Spinat aus der Region, am süßesten in den kühlen Frühlingswochen.",
    pick: "Dunkelgrüne, knackige Blätter, nichts Schmieriges in der Tüte.",
    keep: "Mit Küchenpapier in einer Tüte im Kühlschrank. Innerhalb von 4 Tagen verbrauchen.",
    sources: i("Eine Kühlwetterkultur: am besten im Frühling, mit einer zweiten Ernte im Herbst.")
  },
  eggplant: {
    name: "Auberginen",
    blurb: "Auberginen vom Feld im Spätsommer, für Parmigiana, Baba Ghanoush und den Grill.",
    pick: "Glänzend und schwer, federt beim Drücken zurück, mit grünem Kelch.",
    keep: "Kühl auf der Arbeitsfläche oder im Gemüsefach. Innerhalb weniger Tage verbrauchen.",
    sources: i("Auf dem Markt auch nach schlanken asiatischen und kleinen italienischen Sorten schauen.")
  },
  celery: {
    name: "Staudensellerie",
    blurb: "Sellerie aus der Region ist grüner und viel aromatischer als die blasse Winterware.",
    pick: "Geschlossene, knackige Stangen mit frischem Laub.",
    keep: "In Alufolie gewickelt im Kühlschrank. Hält etwa zwei Wochen.",
    sources: i("Vieles davon aus dem Holland Marsh, nördlich der Stadt.")
  },
  watermelon: {
    name: "Wassermelone",
    blurb: "Wassermelonen aus Ontario, reif geerntet, in den heißesten Sommerwochen.",
    pick: "Schwer, mit einem cremegelben Fleck, wo sie auf dem Feld lag.",
    keep: "Ganz auf der Arbeitsfläche. Angeschnitten abgedeckt im Kühlschrank, 3–4 Tage.",
    sources: i()
  },
  cantaloupe: {
    name: "Cantaloupe-Melone",
    blurb: "Melonen aus der Region werden reif geerntet und duften nach Bonbons.",
    pick: "Kräftiger, süßer Duft am Stielende, das eine glatte, saubere Narbe sein sollte.",
    keep: "Auf der Arbeitsfläche, bis sie duftet, dann in den Kühlschrank.",
    sources: i()
  },
  nectarines: {
    name: "Nektarinen",
    blurb: "Glatthäutige Pfirsiche aus Niagara.",
    pick: "Duftend, an den Schultern leicht nachgebend. Rote Farbe heißt nicht reif.",
    keep: "Auf der Arbeitsfläche nachreifen, dann einige Tage im Kühlschrank.",
    sources: i("Aus den Obstgärten in Niagara, neben den Pfirsichen.")
  },
  haskap: {
    name: "Haskap-Beeren (Maibeeren)",
    blurb: "Länglich, blau und herb, irgendwo zwischen Heidelbeere und Himbeere.",
    pick: "Durch und durch dunkel blauviolett. Grünes Fruchtfleisch heißt unreif.",
    keep: "Kühlschrank, innerhalb weniger Tage essen. Lassen sich gut einfrieren.",
    sources: i("Reif etwa zur selben Zeit wie die ersten Erdbeeren.")
  },
  currants: {
    name: "Rote Johannisbeeren",
    blurb: "Leuchtende, säuerliche Rispen für Gelee, Rote Grütze und Summer Pudding.",
    pick: "Glänzend und durchscheinend, noch an den Rispen.",
    keep: "An den Rispen im Kühlschrank, bis zu einer Woche. Mit einer Gabel abstreifen.",
    sources: i()
  },
  gooseberries: {
    name: "Stachelbeeren",
    blurb: "Herbe grüne Stachelbeeren für Crumble und Stachelbeerkuchen. Reife rote isst man frisch.",
    pick: "Fest und grün zum Kochen, weich und rötlich zum Naschen.",
    keep: "Kühlschrank, bis zu einer Woche. Vor dem Verwenden Stiel und Blüte abzupfen.",
    sources: i()
  },
  scapes: {
    name: "Knoblauchtriebe",
    blurb: "Der geschwungene Blütenstängel des Hartknoblauchs: mildes, grünes Knoblaucharoma für Pesto und den Grill.",
    pick: "Zart und geringelt, bevor die Knospe anschwillt.",
    keep: "In einer Tüte im Kühlschrank, 2–3 Wochen.",
    sources: i("Im Juni von den Knoblauchpflanzen abgebrochen, damit die Knollen dicker werden.")
  },
  rutabaga: {
    name: "Steckrüben",
    blurb: "Süßlich-pfeffrige Rübe zum Stampfen mit Karotten und Butter.",
    pick: "Schwer und fest, mit glatter Schale.",
    keep: "Kühl und dunkel oder im Kühlschrank, wochenlang.",
    sources: i("Oft gewachst verkauft und oft als „turnip“ beschriftet.")
  },
  bokchoy: {
    name: "Pak Choi",
    blurb: "Pak Choi und Shanghai-Choy aus Ontario, am besten im kühlen Herbst.",
    pick: "Knackige weiße Stiele und frische Blätter. Kleine Köpfe sind am zartesten.",
    keep: "In einer Tüte im Kühlschrank, knapp eine Woche.",
    sources: i()
  },
  rapini: {
    name: "Cima di Rapa (Rapini)",
    blurb: "Bitterer Stängelkohl: kurz blanchieren, dann mit Knoblauch, Chili und Olivenöl braten.",
    pick: "Kleine, noch geschlossene Knospen, frisch geschnittene Stiele.",
    keep: "In ein feuchtes Tuch gewickelt im Kühlschrank, etwa 3 Tage.",
    sources: i()
  },
  daikon: {
    name: "Daikon-Rettich",
    blurb: "Großer, milder Rettich für Kkakdugi, Pickles und Suppen. Herbst-Daikon ist am knackigsten.",
    pick: "Schwer und fest, mit glänzender Schale.",
    keep: "Eingewickelt im Kühlschrank, 1–2 Wochen.",
    sources: i()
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
    sources: i("Vom Spätsommer bis zum ersten Frost.")
  },
  morels: {
    name: "Morcheln",
    blurb: "Wabenförmige Wildpilze, die Krönung des Sammelns im Frühling.",
    pick: "Halbiert durchgehend hohl, trocken und elastisch.",
    keep: "In einer Papiertüte im Kühlschrank, 2–3 Tage. Immer durchgaren: Roh machen Morcheln krank.",
    sources: i("Im Frühlingswald gesammelt. Das Angebot ist nie sicher.")
  },
  chanterelles: {
    name: "Pfifferlinge",
    blurb: "Goldene, nach Aprikose duftende Wildpilze aus den Wäldern Ontarios.",
    pick: "Fest und trocken, mit stumpfen Leisten (keinen echten Lamellen), die am Stiel herablaufen.",
    keep: "In einer Papiertüte im Kühlschrank, einige Tage. Abbürsten statt waschen.",
    sources: i("Gesammelt von Mitte Juli bis Anfang August.")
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
function H(e) {
  const n = O[e.id];
  return n ? {
    ...e,
    name: n.name,
    blurb: n.blurb,
    pick: n.pick,
    keep: n.keep,
    sources: e.sources.map((r, a) => {
      var t, l, s, h;
      return {
        ...r,
        region: ((l = (t = n.sources) == null ? void 0 : t[a]) == null ? void 0 : l.region) ?? r.region,
        note: ((h = (s = n.sources) == null ? void 0 : s[a]) == null ? void 0 : h.note) ?? r.note
      };
    })
  } : e;
}
const N = Object.fromEntries(D.map((e) => [e.id, H(e)])), C = {
  de: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
}, P = {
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
    losungMissing: (e) => `Die Losungen für ${e} sind noch nicht eingetragen.`,
    ttc: {
      title: "TTC jetzt",
      asOf: (e) => `Stand ${e}`,
      since: (e) => `seit ${e}`,
      allNormal: "Auf deinen Linien läuft alles normal.",
      slow: "Langsamfahrstellen:",
      line: (e) => `Linie ${e}`,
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
      trainLabel: (e) => `Ein kleiner Zug fährt Eglinton, Bloor-Yonge und Bay an. ${e}`,
      loading: "TTC-Meldungen werden geladen …",
      unavailable: "Die TTC-Meldungen sind gerade nicht erreichbar.",
      stale: "Diese Meldungen sind älter als fünf Minuten; die TTC antwortet gerade nicht.",
      all: "Alle Meldungen auf ttc.ca ↗"
    },
    fodmap: {
      title: "FODMAP",
      rating: { low: "FODMAP-arm", limited: "In kleinen Mengen arm", high: "FODMAP-reich", untested: "Keine Testdaten" },
      upTo: (e) => `arm bis ${e} g pro Mahlzeit`,
      at: (e) => `${e} g als arm getestet, Obergrenze unbekannt`,
      above: (e) => `darüber: ${e}`,
      types: { fructose: "Fruktose", fructans: "Fruktane", sorbitol: "Sorbit", mannitol: "Mannit", gos: "GOS" },
      untested: "Monash hat dazu kein Ergebnis veröffentlicht.",
      source: "Quelle:",
      perMeal: "Laborwerte der Monash University; Mengen gelten pro Mahlzeit. Die Monash-App hat die vollständigen, aktuellen Daten."
    },
    moonHelp: "Die Sonne kreist hinter dem Rad, so wie sie gerade über Toronto steht: links geht sie auf, rechts unter, unter dem Rad ist Nacht. Der Mond steht vereinfacht immer gegenüber, in seiner echten Phase. Das Wetter dahinter ist das aktuelle Wetter in Toronto.",
    status: { peak: "Hochsaison", season: "Saison", storage: "Aus dem Lager", off: "Keine Saison" },
    statusIn: (e, n) => `${e} im ${n}`,
    clickPin: "Klicken zum Anheften",
    clickUnpin: "Klicken zum Lösen",
    origin: { local: "Aus Ontario", import: "Importiert", yearround: "Ontario, ganzjährig" },
    freshAgain: (e) => `Wieder frisch ab ${e}`,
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
    arriving: (e) => `Neu ab ${e}`,
    nothing: "Diesen Monat nichts.",
    kicker: "TORONTO · SAISON",
    counts: (e, n) => `${e} lokal · ${n} importiert`,
    wheelLabel: (e) => `Saisonrad für Obst und Gemüse, ${e}`,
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
      standIn: (e) => `Für diese Sorte gibt es keinen eigenen Eintrag; die Werte gelten für „${e}“.`,
      source: (e, n) => `Quelle: USDA FoodData Central (SR Legacy), Nr. ${n}, „${e}“. Tageswerte nach Health Canada.`,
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
      until: (e) => `bis ${e}`,
      history: "Preisverlauf",
      since: (e, n) => `${e} ${e === 1 ? "Angebot" : "Angebote"} seit ${n}`,
      lowest: (e, n, r) => `Tiefstpreis ${e} (${n}, ${r})`,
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
      mapOne: (e) => `Karte von Midtown Toronto, gezoomt auf ${e}`,
      topics: { all: "Alles", talks: "Lesungen & Vorträge", books: "Bücher & Schreiben", music: "Musik", culture: "Kultur" },
      loading: "Veranstaltungen werden geladen …",
      unavailable: "Die Veranstaltungen der Bibliothek sind gerade nicht erreichbar.",
      empty: "Nichts gefunden – vielleicht einen Filter lockern?",
      today: "Heute",
      tomorrow: "Morgen",
      full: "war ausgebucht",
      fullAsOf: (e) => `Laut Liste vom ${e} ausgebucht. Inzwischen kann wieder etwas frei sein, und Restplätze gibt es oft vor Ort.`,
      weekly: "regelmäßig",
      more: "Weitere Tage zeigen",
      list: "Liste",
      calendar: "Kalender",
      weekdays: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
      moreThatDay: (e) => `+${e} weitere`,
      nothingThatDay: "An diesem Tag nichts.",
      less: "Weniger zeigen",
      asOf: (e) => `Veranstaltungsliste der Toronto Public Library, Stand ${e}. Einzelheiten und Anmeldung auf der TPL-Seite.`,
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
      minutesAgo: (e) => `vor ${e} Min.`,
      hoursAgo: (e) => `vor ${e} Std.`,
      daysAgo: (e) => e === 1 ? "gestern" : `vor ${e} Tagen`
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
    losungMissing: (e) => `The Losungen for ${e} haven’t been added yet.`,
    ttc: {
      title: "TTC now",
      asOf: (e) => `as of ${e}`,
      since: (e) => `since ${e}`,
      allNormal: "All normal on your lines.",
      slow: "Slow zones:",
      line: (e) => `Line ${e}`,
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
      trainLabel: (e) => `A little train calling at Eglinton, Bloor-Yonge and Bay. ${e}`,
      loading: "Loading TTC alerts…",
      unavailable: "TTC alerts can’t be reached right now.",
      stale: "These alerts are over five minutes old; the TTC isn’t answering right now.",
      all: "All alerts on ttc.ca ↗"
    },
    fodmap: {
      title: "FODMAP",
      rating: { low: "Low FODMAP", limited: "Low in small serves", high: "High FODMAP", untested: "Not tested" },
      upTo: (e) => `low up to ${e} g per meal`,
      at: (e) => `${e} g tested low; no upper limit published`,
      above: (e) => `above that: ${e}`,
      types: { fructose: "fructose", fructans: "fructans", sorbitol: "sorbitol", mannitol: "mannitol", gos: "GOS" },
      untested: "Monash has not published a result for this.",
      source: "Source:",
      perMeal: "Monash University lab results; amounts are per meal. The Monash app has the full, current data."
    },
    moonHelp: "The sun circles behind the wheel as it stands over Toronto right now: rising on the left, setting on the right, beneath the wheel at night. The moon, simplified, always rides opposite it, in its real phase. The weather behind it is Toronto’s current weather.",
    status: { peak: "Peak now", season: "In season", storage: "From storage", off: "Out of season" },
    statusIn: (e, n) => `${e} in ${n}`,
    clickPin: "Click to pin",
    clickUnpin: "Click to unpin",
    origin: { local: "Ontario-grown", import: "Imported", yearround: "Ontario, all year" },
    freshAgain: (e) => `Fresh again in ${e}`,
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
    arriving: (e) => `Arriving in ${e}`,
    nothing: "Nothing here this month.",
    kicker: "TORONTO · IN SEASON",
    counts: (e, n) => `${e} local · ${n} imported`,
    wheelLabel: (e) => `Seasonal produce wheel, showing ${e}`,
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
      standIn: (e) => `This variety has no entry of its own; the values are for “${e}”.`,
      source: (e, n) => `Source: USDA FoodData Central (SR Legacy) #${n}, “${e}”. Daily Values from Health Canada.`,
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
      until: (e) => `until ${e}`,
      history: "Price history",
      since: (e, n) => `${e} ${e === 1 ? "deal" : "deals"} since ${n}`,
      lowest: (e, n, r) => `lowest ${e} (${n}, ${r})`,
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
      mapOne: (e) => `Map of midtown Toronto, zoomed to ${e}`,
      topics: { all: "Everything", talks: "Talks & lectures", books: "Books & writing", music: "Music", culture: "Culture" },
      loading: "Loading events…",
      unavailable: "The library’s events can’t be reached right now.",
      empty: "Nothing found. Try loosening a filter?",
      today: "Today",
      tomorrow: "Tomorrow",
      full: "was full",
      fullAsOf: (e) => `Full as of the ${e} list. Spots may have opened since, and leftover seats are often given out at the door.`,
      weekly: "regular",
      more: "Show more days",
      list: "List",
      calendar: "Calendar",
      weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      moreThatDay: (e) => `+${e} more`,
      nothingThatDay: "Nothing that day.",
      less: "Show fewer",
      asOf: (e) => `Toronto Public Library events list as of ${e}. Details and registration on the TPL page.`,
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
      minutesAgo: (e) => `${e} min ago`,
      hoursAgo: (e) => `${e} h ago`,
      daysAgo: (e) => e === 1 ? "yesterday" : `${e} days ago`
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
function I(e) {
  const n = C[e], r = n.map((t) => t.slice(0, 3)), a = P[e];
  return {
    lang: e,
    t: a,
    months: n,
    mon: r,
    item: (t) => e === "de" ? N[t.id] ?? t : t,
    store: (t) => e === "de" ? { ...t, near: t.nearDe ?? t.near, note: t.noteDe ?? t.note } : t,
    range: (t) => G(t).map(([l, s]) => s === 12 ? a.allYear : s === 1 ? r[l] : `${r[l]}–${r[(l + s - 1) % 12]}`).join(", ")
  };
}
const S = w.createContext(I("de"));
function U({ value: e, children: n }) {
  return /* @__PURE__ */ B.jsx(S.Provider, { value: e, children: n });
}
const j = () => w.useContext(S), o = Math.PI / 180, E = 864e5, R = 2440588, $ = 2451545, d = o * 23.4397, K = (e) => e.valueOf() / E - 0.5 + R - $, z = (e, n) => Math.atan2(Math.sin(e) * Math.cos(d) - Math.tan(n) * Math.sin(d), Math.cos(e)), M = (e, n) => Math.asin(Math.sin(n) * Math.cos(d) + Math.cos(n) * Math.sin(d) * Math.sin(e)), v = (e, n, r) => Math.atan2(Math.sin(e), Math.cos(e) * Math.sin(n) - Math.tan(r) * Math.cos(n)), y = (e, n, r) => Math.asin(Math.sin(n) * Math.sin(r) + Math.cos(n) * Math.cos(r) * Math.cos(e)), T = (e, n) => o * (280.16 + 360.9856235 * e) - n;
function A(e) {
  const n = o * (357.5291 + 0.98560028 * e), r = o * (1.9148 * Math.sin(n) + 0.02 * Math.sin(2 * n) + 3e-4 * Math.sin(3 * n)), a = n + r + o * 102.9372 + Math.PI;
  return { dec: M(a, 0), ra: z(a, 0) };
}
function Z(e) {
  const n = o * (218.316 + 13.176396 * e), r = o * (134.963 + 13.064993 * e), a = o * (93.272 + 13.22935 * e), t = n + o * 6.289 * Math.sin(r), l = o * 5.128 * Math.sin(a);
  return { ra: z(t, l), dec: M(t, l), dist: 385001 - 20905 * Math.cos(r) };
}
function q(e, n, r) {
  const a = o * -r, t = o * n, l = K(e), s = A(l), h = T(l, a) - s.ra;
  return { altitude: y(h, t, s.dec) / o, azimuth: v(h, t, s.dec) / o };
}
function Q(e, n, r) {
  const a = o * -r, t = o * n, l = K(e), s = Z(l), h = T(l, a) - s.ra;
  let u = y(h, t, s.dec);
  u > 0 && (u += 2967e-7 / Math.tan(u + 312536e-8 / (u + 0.08901179)));
  const F = Math.atan2(Math.sin(h), Math.tan(t) * Math.cos(s.dec) - Math.sin(s.dec) * Math.cos(h)), c = A(l), m = 149598e3, b = Math.acos(Math.sin(c.dec) * Math.sin(s.dec) + Math.cos(c.dec) * Math.cos(s.dec) * Math.cos(c.ra - s.ra)), k = Math.atan2(m * Math.sin(b), s.dist - m * Math.cos(b)), p = Math.atan2(
    Math.cos(c.dec) * Math.sin(c.ra - s.ra),
    Math.sin(c.dec) * Math.cos(s.dec) - Math.cos(c.dec) * Math.sin(s.dec) * Math.cos(c.ra - s.ra)
  );
  return {
    altitude: u / o,
    azimuth: v(h, t, s.dec) / o,
    fraction: (1 + Math.cos(k)) / 2,
    phase: 0.5 + 0.5 * k * (p < 0 ? -1 : 1) / Math.PI,
    // Measured from the zenith, eastward. Facing south, east is to the left,
    // so on screen that is counter-clockwise: negate for canvas rotation.
    limbAngle: -(p - F)
  };
}
function Y(e) {
  const n = (e % 1 + 1) % 1;
  return n < 0.03 || n > 0.97 ? "new" : n < 0.22 ? "waxingCrescent" : n < 0.28 ? "firstQuarter" : n < 0.47 ? "waxingGibbous" : n < 0.53 ? "full" : n < 0.72 ? "waningGibbous" : n < 0.78 ? "lastQuarter" : "waningCrescent";
}
export {
  U as L,
  x as a,
  W as b,
  Q as c,
  q as d,
  I as e,
  L as i,
  G as m,
  Y as p,
  J as s,
  j as u
};
