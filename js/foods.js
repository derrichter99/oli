// Lebensmittel-Datenbank
// Ampel: g = empfehlenswert, y = weniger empfehlenswert, r = nicht empfehlenswert
// Quelle "Flyer": Flyer „Gesunde Ernährung in der Schwangerschaft“ (rund-ums-baby.de)
// Quelle "gesund.bund.de": Ergänzung für Dinge, die der Flyer nicht abdeckt oder wo
// die aktuelle Empfehlung strenger ist (https://gesund.bund.de/schwangerschaft-ernaehrung)
// Nährwerte (nut) pro 100 g, gerundete Richtwerte aus üblichen Nährwerttabellen:
// [kcal, Eiweiß g, Folat µg, Eisen mg, Jod µg, Calcium mg, Magnesium mg, DHA mg, B12 µg, Ballaststoffe g, Zink mg, Vitamin C mg, Vitamin D µg]
// p = übliche Portion in g

export const NUTRIENTS = [
  { key: 'kcal', name: 'Energie', unit: 'kcal' },
  { key: 'prot', name: 'Eiweiß', unit: 'g' },
  { key: 'fol', name: 'Folat', unit: 'µg' },
  { key: 'fe', name: 'Eisen', unit: 'mg' },
  { key: 'jod', name: 'Jod', unit: 'µg' },
  { key: 'ca', name: 'Calcium', unit: 'mg' },
  { key: 'mg', name: 'Magnesium', unit: 'mg' },
  { key: 'dha', name: 'Omega-3 (DHA)', unit: 'mg' },
  { key: 'b12', name: 'Vitamin B12', unit: 'µg' },
  { key: 'fib', name: 'Ballaststoffe', unit: 'g' },
  { key: 'zn', name: 'Zink', unit: 'mg' },
  { key: 'vc', name: 'Vitamin C', unit: 'mg' },
  { key: 'vd', name: 'Vitamin D', unit: 'µg' },
];

const F = 'Flyer';
const B = 'gesund.bund.de';
const W_INF = 'Gefahr einer Lebensmittelinfektion nicht völlig auszuschließen, evtl. schadstoffbelastet.';
const W_ARM = 'Vitamin- und nährstoffärmer und/oder mehr Zucker oder Fett.';
const W_GUT = 'Reich an wichtigen Nährstoffen und Vitaminen.';

export const CATEGORIES = [
  'Obst und Gemüse', 'Brot, Backwaren, Getreide', 'Eier', 'Milch und Milchprodukte',
  'Käse', 'Fleisch und Wurst', 'Fisch', 'Nüsse, Samen, Öle', 'Getränke', 'Sonstiges',
];

export const FOODS = [
  // ---------- Obst und Gemüse ----------
  { n: 'Apfel', c: 0, l: 'g', why: W_GUT, tip: 'Gut waschen oder schälen.', src: F, p: 150, nut: [55, 0.3, 7, 0.2, 1, 6, 5, 0, 0, 2.3, 0.1, 12, 0] },
  { n: 'Banane', c: 0, l: 'g', why: W_GUT, src: F, p: 120, nut: [95, 1.1, 20, 0.3, 1, 6, 30, 0, 0, 1.8, 0.2, 10, 0] },
  { n: 'Orange', a: ['Apfelsine', 'Mandarine', 'Clementine'], c: 0, l: 'g', why: W_GUT, tip: 'Vitamin C hilft, Eisen aus Pflanzen aufzunehmen.', src: F, p: 150, nut: [45, 1, 30, 0.2, 1, 40, 12, 0, 0, 2, 0.1, 50, 0] },
  { n: 'Erdbeeren', a: ['Beeren', 'Himbeeren', 'Heidelbeeren', 'Blaubeeren'], c: 0, l: 'g', why: W_GUT, tip: 'Frische Beeren gründlich waschen. TK-Beeren vor dem Essen erhitzen.', src: F, p: 150, nut: [32, 0.8, 45, 0.4, 1, 20, 15, 0, 0, 1.6, 0.2, 60, 0] },
  { n: 'Kiwi', c: 0, l: 'g', why: W_GUT, src: F, p: 80, nut: [60, 1, 30, 0.3, 1, 35, 17, 0, 0, 3, 0.1, 60, 0] },
  { n: 'Avocado', c: 0, l: 'g', why: W_GUT, src: F, p: 80, nut: [160, 2, 60, 0.6, 1, 12, 29, 0, 0, 6.7, 0.5, 10, 0] },
  { n: 'Getrocknete Aprikosen', a: ['Trockenobst', 'Datteln'], c: 0, l: 'g', why: W_GUT, tip: 'Guter Eisenlieferant als Snack.', src: F, p: 30, nut: [240, 3.4, 10, 3.5, 1, 55, 40, 0, 0, 7, 0.4, 1, 0] },
  { n: 'Brokkoli', c: 0, l: 'g', why: W_GUT, tip: 'Viel Folat. Kurz dünsten statt lange kochen.', src: F, p: 150, nut: [35, 2.8, 110, 0.7, 2, 45, 20, 0, 0, 3, 0.4, 65, 0] },
  { n: 'Spinat', a: ['Blattspinat'], c: 0, l: 'g', why: W_GUT, tip: 'Frisch gründlich waschen. Viel Folat und Eisen.', src: F, p: 150, nut: [23, 2.9, 145, 3.6, 12, 100, 80, 0, 0, 2.4, 0.6, 20, 0] },
  { n: 'Feldsalat', a: ['Salat', 'Blattsalat', 'Kopfsalat', 'Eisbergsalat'], c: 0, l: 'g', why: W_GUT, tip: 'Frisch und gut gewaschen. Fertig geschnittener Salat aus der Tüte ist weniger empfehlenswert.', src: F, p: 50, nut: [14, 1.8, 145, 2.0, 1, 32, 13, 0, 0, 1.5, 0.5, 35, 0] },
  { n: 'Rucola', c: 0, l: 'g', why: W_GUT, tip: 'Gründlich waschen.', src: F, p: 40, nut: [25, 2.6, 95, 1.5, 1, 160, 47, 0, 0, 1.6, 0.5, 15, 0] },
  { n: 'Grünkohl', c: 0, l: 'g', why: W_GUT, src: F, p: 150, nut: [35, 3, 90, 1.4, 1, 150, 25, 0, 0, 3.5, 0.4, 40, 0] },
  { n: 'Paprika', c: 0, l: 'g', why: W_GUT, src: F, p: 120, nut: [37, 1, 60, 0.4, 1, 10, 12, 0, 0, 3.6, 0.2, 140, 0] },
  { n: 'Tomate', a: ['Tomaten'], c: 0, l: 'g', why: W_GUT, src: F, p: 100, nut: [18, 0.9, 22, 0.3, 1, 9, 11, 0, 0, 1, 0.2, 20, 0] },
  { n: 'Karotte', a: ['Möhre', 'Möhren', 'Karotten'], c: 0, l: 'g', why: W_GUT, src: F, p: 100, nut: [36, 0.9, 25, 0.4, 1, 35, 12, 0, 0, 3.6, 0.3, 6, 0] },
  { n: 'Gurke', c: 0, l: 'g', why: W_GUT, src: F, p: 100, nut: [13, 0.6, 15, 0.2, 1, 15, 8, 0, 0, 0.5, 0.2, 8, 0] },
  { n: 'Erbsen', a: ['Tiefkühlgemüse', 'TK-Gemüse'], c: 0, l: 'g', why: W_GUT, tip: 'Naturbelassenes Tiefkühlgemüse ist empfehlenswert.', src: F, p: 150, nut: [80, 5.4, 60, 1.5, 1, 25, 30, 0, 0, 5, 0.8, 15, 0] },
  { n: 'Linsen', a: ['Hülsenfrüchte', 'Linsensuppe', 'Dal'], c: 0, l: 'g', why: W_GUT, tip: 'Viel Folat, Eisen und Eiweiß.', src: F, p: 150, nut: [115, 9, 180, 3.3, 1, 19, 36, 0, 0, 8, 1.3, 1, 0] },
  { n: 'Kichererbsen', a: ['Hummus', 'Falafel'], c: 0, l: 'g', why: W_GUT, src: F, p: 150, nut: [165, 9, 170, 2.9, 1, 50, 48, 0, 0, 7.6, 1.5, 1, 0] },
  { n: 'Weiße Bohnen', a: ['Bohnen', 'Kidneybohnen'], c: 0, l: 'g', why: W_GUT, src: F, p: 150, nut: [125, 8.5, 80, 2.5, 1, 60, 50, 0, 0, 6.5, 1, 0, 0] },
  { n: 'Kartoffeln', a: ['Kartoffel', 'Pellkartoffeln', 'Salzkartoffeln'], c: 0, l: 'g', why: W_GUT, src: F, p: 200, nut: [75, 2, 20, 0.4, 3, 6, 20, 0, 0, 1.7, 0.3, 12, 0] },
  { n: 'Frisch gepresster Saft', a: ['Smoothie selbstgemacht'], c: 0, l: 'g', why: W_GUT, tip: 'Nur aus frischem, gut gewaschenem oder geschältem Obst und Gemüse.', src: F },
  { n: 'Orangensaft', a: ['Fruchtsaft', 'Apfelsaft', 'Saft'], c: 0, l: 'g', why: 'Industriell hergestellter, reiner Fruchtsaft ist empfehlenswert.', tip: 'Darauf achten, dass es Saft ist und kein Nektar.', src: F, p: 200, nut: [45, 0.7, 20, 0.1, 1, 10, 10, 0, 0, 0.2, 0.1, 40, 0] },
  { n: 'Nektar', a: ['Fruchtnektar', 'Saft mit Zucker'], c: 0, l: 'y', why: W_ARM, src: F },
  { n: 'Kompott', a: ['Apfelmus', 'Mus', 'Marmelade', 'Konfitüre', 'gekochtes Obst'], c: 0, l: 'y', why: W_ARM, src: F },
  { n: 'Dosenobst', a: ['Dosengemüse', 'Konserve', 'Ananas aus der Dose'], c: 0, l: 'y', why: W_ARM, src: F },
  { n: 'Salat aus der Tüte', a: ['Fertigsalat', 'abgepackter Salat', 'geschnittenes Obst', 'Obstbecher', 'vorgeschnittene Melone'], c: 0, l: 'y', why: 'Fertig geschnittene, abgepackte Salate und Obstportionen sind nährstoffärmer. Keime können sich darin vermehren.', tip: 'Lieber selbst frisch schneiden und waschen.', src: F },
  { n: 'Ungewaschenes Obst oder Gemüse', a: ['ungewaschen', 'ungewaschener Salat'], c: 0, l: 'r', why: W_INF, tip: 'Obst, Gemüse und Salat immer gründlich waschen oder schälen.', src: F },
  { n: 'Smoothie gekauft', a: ['Shake', 'Smoothie'], c: 0, l: 'y', why: 'Gekaufte Smoothies sind oft gezuckert und nährstoffärmer. Bei ungewaschenen Zutaten besteht Infektionsgefahr.', tip: 'Am besten selbst aus gewaschenem Obst machen.', src: F },

  // ---------- Brot, Backwaren, Getreide ----------
  { n: 'Vollkornbrot', a: ['Brot', 'Schwarzbrot', 'Vollkornbrötchen', 'Roggenbrot'], c: 1, l: 'g', why: W_GUT + ' Grundsätzlich sind alle Vollkornprodukte empfehlenswert.', tip: 'Nicht ausschließlich Vollkorn essen, das kann die Verdauung belasten.', src: F, p: 50, nut: [220, 7, 30, 2.0, 2, 40, 60, 0, 0, 7.5, 1.8, 0, 0] },
  { n: 'Haferflocken', a: ['Porridge', 'Haferbrei', 'Overnight Oats'], c: 1, l: 'g', why: W_GUT, src: F, p: 50, nut: [370, 13.5, 60, 4.6, 1, 55, 130, 0, 0, 10, 4, 0, 0] },
  { n: 'Müsli ohne Zucker', a: ['Müsli'], c: 1, l: 'g', why: W_GUT, tip: 'Kein Frischkornmüsli aus rohem, frisch geschrotetem Getreide.', src: F, p: 60, nut: [360, 10, 50, 3.5, 2, 60, 100, 0, 0, 8, 2.5, 0, 0] },
  { n: 'Vollkornnudeln', a: ['Vollkornpasta'], c: 1, l: 'g', why: W_GUT, src: F, p: 200, nut: [150, 6, 12, 1.5, 1, 15, 45, 0, 0, 4.5, 1.2, 0, 0] },
  { n: 'Naturreis', a: ['Vollkornreis'], c: 1, l: 'g', why: W_GUT, src: F, p: 180, nut: [120, 2.6, 8, 0.5, 1, 10, 40, 0, 0, 1.6, 0.8, 0, 0] },
  { n: 'Quinoa', a: ['Bulgur', 'Couscous'], c: 1, l: 'g', why: W_GUT, src: F, p: 150, nut: [120, 4.4, 42, 1.5, 1, 17, 64, 0, 0, 2.8, 1.1, 0, 0] },
  { n: 'Weißbrot', a: ['Brötchen', 'Toast', 'Baguette', 'Semmel', 'Weißmehl'], c: 1, l: 'y', why: W_ARM, tip: '1–2 Mal pro Woche Weißbrot oder Brötchen sind in Ordnung.', src: F, p: 50, nut: [260, 8.5, 15, 1.0, 2, 25, 25, 0, 0, 3, 0.7, 0, 0] },
  { n: 'Nudeln', a: ['Pasta', 'Spaghetti', 'weiße Nudeln'], c: 1, l: 'y', why: W_ARM, tip: 'Vollkornnudeln sind die bessere Wahl.', src: F, p: 200, nut: [150, 5, 6, 0.6, 1, 10, 20, 0, 0, 1.5, 0.5, 0, 0] },
  { n: 'Reis', a: ['weißer Reis', 'Basmati'], c: 1, l: 'y', why: W_ARM, tip: 'Naturreis ist die bessere Wahl.', src: F, p: 180, nut: [130, 2.7, 4, 0.2, 1, 5, 15, 0, 0, 0.4, 0.5, 0, 0] },
  { n: 'Gesüßte Frühstücksflocken', a: ['Cornflakes', 'Cerealien', 'Schokomüsli'], c: 1, l: 'y', why: W_ARM, src: F },
  { n: 'Kuchen', a: ['Torte', 'Kekse', 'Gebäck', 'Croissant', 'Muffin'], c: 1, l: 'y', why: W_ARM, tip: 'Achtung bei Torten mit roher Creme oder rohem Ei.', src: F, p: 100, nut: [380, 5, 10, 1, 3, 40, 15, 0, 0.2, 1, 0.5, 0, 0] },
  { n: 'Pommes', a: ['Pommes frites', 'Fritten'], c: 1, l: 'y', why: W_ARM, src: F, p: 150, nut: [290, 3.5, 15, 0.8, 1, 10, 30, 0, 0, 3, 0.4, 10, 0] },
  { n: 'Chips', a: ['Kartoffelchips', 'Knabberzeug', 'Flips'], c: 1, l: 'y', why: W_ARM, src: F, p: 30, nut: [540, 6, 20, 1.5, 1, 25, 50, 0, 0, 4, 1, 15, 0] },
  { n: 'Pizza', a: ['Pizza Margherita'], c: 1, l: 'y', why: W_ARM, tip: 'Gut durchgebacken ist in Ordnung. Kein roher Schinken, keine Salami als Belag.', src: F, p: 350, nut: [250, 10, 20, 1.2, 5, 150, 25, 0, 0.3, 2, 1, 2, 0] },
  { n: 'Frischkornmüsli', a: ['rohes Getreide', 'Getreide roh'], c: 1, l: 'r', why: W_INF, src: F },
  { n: 'Keimlinge', a: ['Sprossen', 'Getreidekeimlinge', 'Kresse', 'Mungobohnensprossen', 'Alfalfa'], c: 1, l: 'r', why: W_INF, tip: 'Nur gut durcherhitzt essen.', src: F },

  // ---------- Eier ----------
  { n: 'Hart gekochtes Ei', a: ['Ei', 'Eier', 'gekochtes Ei', 'hartes Ei'], c: 2, l: 'g', why: W_GUT + ' Nur wenn Eiweiß und Eigelb ganz fest sind.', tip: 'Zwei bis drei Eier pro Woche genügen.', src: F, p: 60, nut: [150, 12.5, 50, 1.8, 10, 55, 12, 30, 1.0, 0, 1.3, 0, 2] },
  { n: 'Rührei durchgegart', a: ['festes Rührei', 'Spiegelei durchgebraten', 'Omelett'], c: 2, l: 'g', why: 'Völlig durchgegarte Eier sind empfehlenswert.', tip: 'Eigelb muss fest sein.', src: F, p: 120, nut: [150, 12.5, 50, 1.8, 10, 55, 12, 30, 1.0, 0, 1.3, 0, 2] },
  { n: 'Weiches Ei', a: ['Frühstücksei', 'wachsweiches Ei', 'pochiertes Ei', 'Spiegelei', 'Rührei weich', 'Eggs Benedict'], c: 2, l: 'r', why: 'Nicht durchgegarte Eier: ' + W_INF + ' (Salmonellen)', tip: 'Eier immer so lange garen, bis Eiweiß und Eigelb fest sind.', src: F },
  { n: 'Rohes Ei', a: ['Tiramisu', 'Mousse au Chocolat', 'Eischnee', 'Keksteig', 'roher Teig', 'Zabaione', 'Eierlikör'], c: 2, l: 'r', why: 'Rohe Eier und damit zubereitete Speisen: ' + W_INF, tip: 'Gekaufte, haltbare Produkte enthalten meist pasteurisiertes Ei. Im Zweifel weglassen.', src: F },
  { n: 'Selbstgemachte Mayonnaise', a: ['Aioli', 'Hollandaise', 'Sauce Hollandaise', 'Caesar Dressing'], c: 2, l: 'r', why: 'Enthält rohes Ei. ' + W_INF, src: F },

  // ---------- Milch ----------
  { n: 'Milch 1,5 %', a: ['Milch', 'fettarme Milch', 'H-Milch', 'Buttermilch', 'Sauermilch'], c: 3, l: 'g', why: W_GUT + ' Handelsübliche Milch ist wärmebehandelt, um Keime abzutöten.', src: F, p: 200, nut: [47, 3.4, 5, 0.05, 15, 120, 12, 0, 0.4, 0, 0.4, 1, 0.05] },
  { n: 'Naturjoghurt', a: ['Joghurt', 'Skyr', 'Kefir'], c: 3, l: 'g', why: W_GUT, src: F, p: 150, nut: [50, 4, 10, 0.05, 10, 120, 12, 0, 0.4, 0, 0.5, 1, 0] },
  { n: 'Magerquark', a: ['Quark'], c: 3, l: 'g', why: W_GUT, src: F, p: 125, nut: [70, 12, 25, 0.1, 10, 90, 12, 0, 0.8, 0, 0.5, 1, 0] },
  { n: 'Margarine', a: ['fettreduzierte Butter', 'Halbfettbutter'], c: 3, l: 'g', why: 'Fettreduzierte Butter und Margarine sind empfehlenswert.', src: F, p: 10, nut: [720, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2.5] },
  { n: 'Vollmilch', a: ['Milch 3,5 %'], c: 3, l: 'y', why: W_ARM, src: F, p: 200, nut: [64, 3.3, 5, 0.05, 15, 120, 12, 0, 0.4, 0, 0.4, 1, 0.1] },
  { n: 'Butter', c: 3, l: 'y', why: W_ARM, src: F, p: 10, nut: [740, 0.7, 3, 0.1, 3, 15, 2, 0, 0.2, 0, 0.1, 0, 1.2] },
  { n: 'Sahne', a: ['Schlagsahne', 'Sahnepudding', 'Pudding', 'Crème fraîche', 'Schmand'], c: 3, l: 'y', why: W_ARM, src: F },
  { n: 'Fruchtjoghurt', a: ['Fruchtquark', 'Joghurt mit Frucht'], c: 3, l: 'y', why: W_ARM, tip: 'Besser Naturjoghurt mit frischem Obst.', src: F },
  { n: 'Rohmilch', a: ['Vorzugsmilch', 'Milch vom Bauernhof', 'Milchtankstelle', 'unpasteurisierte Milch'], c: 3, l: 'r', why: 'Nicht wärmebehandelt. ' + W_INF + ' (Listerien)', tip: 'Rohmilch und Vorzugsmilch sind auf der Packung gekennzeichnet.', src: F },
  { n: 'Softeis', a: ['Eis', 'Speiseeis', 'offenes Eis'], c: 3, l: 'y', why: 'Offen verkauftes Softeis kann Keime enthalten.', tip: 'Abgepacktes Eis aus dem Supermarkt ist die sicherere Wahl. Im Zweifel fragen, ob es aus pasteurisierter Milch ist.', src: B },

  // ---------- Käse ----------
  { n: 'Käse', a: ['Käse allgemein', 'Käsebrot'], c: 4, l: 'y', why: 'Kommt auf die Sorte an. Schnitt- und Hartkäse aus pasteurisierter Milch sind empfehlenswert. Käse aus Rohmilch (außer Hartkäse), Käse mit Rotschmiere, Sauermilchkäse und offen verkaufter Käse sind nicht empfehlenswert.', tip: 'Packung prüfen, ob „aus Rohmilch“ draufsteht, und die Rinde immer abschneiden. Gib die Sorte ein, dann bekommst du eine genaue Antwort.', src: F },
  { n: 'Gouda', a: ['Butterkäse', 'Edamer', 'Schnittkäse', 'Tilsiter'], c: 4, l: 'g', why: 'Magere Käsesorten aus pasteurisierter Milch sind empfehlenswert.', tip: 'Rinde immer abschneiden. Auf der Packung prüfen, dass er nicht aus Rohmilch ist.', src: F, p: 30, nut: [330, 26, 15, 0.3, 20, 800, 35, 0, 1.5, 0, 3.5, 0, 0.5] },
  { n: 'Emmentaler', a: ['Bergkäse', 'Hartkäse', 'Parmesan', 'Grana Padano', 'Pecorino'], c: 4, l: 'g', why: 'Hartkäse ist in Ordnung, auch aus Rohmilch, wenn die Rinde abgeschnitten wird.', tip: 'Rinde abschneiden. Bei Rohmilch-Hartkäse nur gut gereiften, harten Käse.', src: F, p: 30, nut: [380, 29, 10, 0.3, 20, 1000, 35, 0, 1.5, 0, 4.5, 0, 1.1] },
  { n: 'Brie aus pasteurisierter Milch', a: ['Brie', 'Camembert', 'Camembert pasteurisiert', 'Weichkäse pasteurisiert', 'Weichkäse'], c: 4, l: 'g', why: 'Brie ist in der Regel aus wärmebehandelter Milch hergestellt und dann in Ordnung.', tip: 'Packung prüfen: steht dort „aus Rohmilch“, nicht essen. Rinde abschneiden.', src: F, p: 30, nut: [340, 20, 60, 0.3, 15, 300, 20, 0, 1.5, 0, 2.5, 0, 0.5] },
  { n: 'Mozzarella', a: ['Burrata', 'Büffelmozzarella'], c: 4, l: 'g', why: 'Abgepackter Mozzarella aus pasteurisierter Milch ist in Ordnung.', tip: 'Packung prüfen. Offen verkauften oder eingelegten Käse meiden.', src: F, p: 60, nut: [250, 19, 10, 0.2, 15, 400, 20, 0, 1.5, 0, 2.5, 0, 0] },
  { n: 'Hüttenkäse', a: ['Körniger Frischkäse', 'Cottage Cheese'], c: 4, l: 'g', why: W_GUT, tip: 'Abgepackt aus pasteurisierter Milch.', src: F, p: 100, nut: [100, 12, 10, 0.1, 10, 95, 8, 0, 0.6, 0, 0.4, 0, 0] },
  { n: 'Frischkäse abgepackt', a: ['Frischkäse', 'Philadelphia', 'Mascarpone'], c: 4, l: 'g', why: 'Abgepackter Frischkäse aus pasteurisierter Milch ist in Ordnung. Offen verkaufter Frischkäse nicht.', tip: 'Mascarpone nur ohne rohes Ei, also nicht im klassischen Tiramisu.', src: F },
  { n: 'Feta abgepackt', a: ['Feta', 'Schafskäse', 'Hirtenkäse', 'Halloumi'], c: 4, l: 'g', why: 'Abgepackt aus pasteurisierter Milch in Ordnung. Feta aus Rohmilch und offen eingelegter Käse nicht.', tip: 'Packung prüfen. Gebackener Feta oder Halloumi ist immer in Ordnung.', src: B },
  { n: 'Käse über 40 % Fett', a: ['Doppelrahmkäse', 'fetter Käse', 'Streichkäse', 'Schmelzkäse'], c: 4, l: 'y', why: W_ARM, src: F },
  { n: 'Käserinde', a: ['Rinde'], c: 4, l: 'r', why: W_INF + ' (Listerien)', tip: 'Rinde immer abschneiden.', src: F },
  { n: 'Rohmilchkäse', a: ['Käse aus Rohmilch', 'Camembert aus Rohmilch', 'Roquefort', 'Gorgonzola', 'Brie de Meaux', 'Weichkäse aus Rohmilch', 'Schnittkäse aus Rohmilch', 'Raclette Rohmilch'], c: 4, l: 'r', why: 'Schnitt- und Weichkäse aus Rohmilch: ' + W_INF + ' (Listerien)', tip: 'Gebacken oder überbacken (heiß, durcherhitzt) ist das Risiko gebannt.', src: F },
  { n: 'Käse mit Rotschmiere', a: ['Limburger', 'Romadur', 'Münsterkäse', 'Munster', 'Rotschmierkäse'], c: 4, l: 'r', why: W_INF + ' (Listerien)', src: F },
  { n: 'Sauermilchkäse', a: ['Harzer', 'Handkäse', 'Mainzer', 'Quargel', 'Kochkäse'], c: 4, l: 'r', why: W_INF + ' (Listerien)', src: F },
  { n: 'Offen verkaufter Käse', a: ['Käse von der Theke offen', 'eingelegter Käse', 'Käse in Öl', 'offener Frischkäse', 'Antipasti Käse'], c: 4, l: 'r', why: 'Offen verkaufter Frischkäse und eingelegter Käse: ' + W_INF, src: F },

  // ---------- Fleisch und Wurst ----------
  { n: 'Fleisch', a: ['Fleisch allgemein'], c: 5, l: 'g', why: 'Mageres, gut durchgegartes Fleisch ist empfehlenswert. Rohes oder nicht durchgebratenes Fleisch nicht.', tip: 'Immer ganz durchgaren, kein rosa Kern.', src: F },
  { n: 'Döner', a: ['Dürüm', 'Kebab', 'Gyros', 'Shawarma'], c: 5, l: 'y', why: 'Das Fleisch ist meist gut durcherhitzt. Risiken sind ungewaschener Salat und Soßen mit rohem Ei.', tip: 'Fleisch gut durchgegart bestellen, im Zweifel ohne Salat und ohne selbstgemachte Soße.', src: F },
  { n: 'Hähnchenbrust', a: ['Hähnchen', 'Huhn', 'Geflügel', 'Chicken', 'Hühnchen'], c: 5, l: 'g', why: 'Mageres, gut durchgegartes Geflügel ist empfehlenswert.', tip: 'Immer ganz durchgaren, innen nicht mehr rosa.', src: F, p: 150, nut: [150, 30, 5, 0.8, 2, 12, 28, 0, 0.4, 0, 1, 0, 0.1] },
  { n: 'Putenbrust', a: ['Pute', 'Truthahn'], c: 5, l: 'g', why: 'Mageres, gut durchgegartes Geflügel ist empfehlenswert.', tip: 'Immer ganz durchgaren.', src: F, p: 150, nut: [140, 29, 8, 1.0, 2, 12, 28, 0, 0.5, 0, 1.5, 0, 0] },
  { n: 'Rindfleisch durchgebraten', a: ['Rind', 'Rindfleisch', 'Steak durchgebraten', 'Gulasch', 'Hackfleisch durchgebraten', 'Bolognese', 'Frikadelle', 'Burger durchgebraten'], c: 5, l: 'g', why: 'Mageres, gut durchgegartes Fleisch ist empfehlenswert. Viel Eisen und B12.', tip: 'Ganz durchgaren, kein rosa Kern.', src: F, p: 150, nut: [180, 30, 8, 2.8, 2, 6, 25, 0, 2.5, 0, 6, 0, 0.1] },
  { n: 'Schweinefilet', a: ['Schwein', 'Schweinefleisch', 'Schnitzel'], c: 5, l: 'g', why: 'Mageres, gut durchgegartes Fleisch ist empfehlenswert.', tip: 'Ganz durchgaren.', src: F, p: 150, nut: [160, 29, 3, 1.3, 2, 8, 28, 0, 0.8, 0, 2.5, 0, 0] },
  { n: 'Gekochter Schinken', a: ['Kochschinken', 'Bratenaufschnitt', 'Putenaufschnitt', 'Hähnchenaufschnitt'], c: 5, l: 'g', why: 'Magerer Bratenaufschnitt und gekochter Schinken ohne Fettrand sind empfehlenswert.', src: F, p: 30, nut: [120, 20, 2, 1.0, 3, 10, 20, 0, 0.5, 0, 2, 0, 0] },
  { n: 'Wurst', a: ['Würstchen', 'Bratwurst', 'Wiener', 'Fleischwurst', 'Lyoner', 'Leberwurst', 'Bierschinken', 'Mortadella', 'Currywurst'], c: 5, l: 'y', why: W_ARM, tip: 'Brühwurst und Bratwurst gut erhitzen. Keine Rohwurst.', src: F },
  { n: 'Fettes Fleisch', a: ['Bauchfleisch', 'Speck gebraten', 'Schweinebauch', 'Haxe'], c: 5, l: 'y', why: W_ARM, src: F },
  { n: 'Leber', a: ['Rinderleber', 'Kalbsleber', 'Geflügelleber', 'Leberpastete'], c: 5, l: { t1: 'r', t2: 'y', t3: 'y' }, why: 'Leber enthält sehr viel Vitamin A, das dem Baby in großen Mengen schaden kann.', tip: 'Im ersten Drittel der Schwangerschaft ganz meiden, danach höchstens 125 g pro Woche. Der Flyer stuft Leber nur als „weniger empfehlenswert“ ein, die aktuelle Empfehlung ist strenger.', src: B, p: 100, nut: [135, 21, 250, 7, 5, 6, 18, 0, 60, 0, 5, 25, 1.7] },
  { n: 'Rohes Fleisch', a: ['Tatar', 'Mett', 'Hackepeter', 'Carpaccio', 'Steak medium', 'Steak rare', 'rosa Fleisch', 'blutig', 'Roastbeef rosa', 'Vitello Tonnato'], c: 5, l: 'r', why: 'Rohes oder nicht durchgebratenes Fleisch: ' + W_INF + ' (Toxoplasmose, Listerien)', src: F },
  { n: 'Rohe Pökelware', a: ['Kasseler roh', 'Rauchfleisch', 'Schinken roh', 'Rohschinken', 'Serrano', 'Parmaschinken', 'Prosciutto', 'Schwarzwälder Schinken', 'Lachsschinken', 'Bündnerfleisch', 'Bresaola', 'Speck roh'], c: 5, l: 'r', why: 'Rohe Pökelfleischprodukte: ' + W_INF + ' (Toxoplasmose, Listerien)', tip: 'Auf heißer Pizza mitgebacken ist das Risiko deutlich kleiner.', src: F },
  { n: 'Streichfähige Rohwurst', a: ['Teewurst', 'Mettwurst', 'Zwiebelmettwurst', 'Streichmett'], c: 5, l: 'r', why: W_INF + ' (Listerien, Toxoplasmose)', src: F },
  { n: 'Salami', a: ['Rohwurst', 'Chorizo', 'Cervelatwurst', 'Landjäger', 'Pfefferbeißer', 'Peperoni-Salami'], c: 5, l: 'r', why: 'Rohwurst wird nicht erhitzt. Es besteht Gefahr von Toxoplasmose und Listerien.', tip: 'Als Pizzabelag durchgebacken ist das Risiko deutlich kleiner.', src: B },
  { n: 'Fleischsalat', a: ['Wurstsalat', 'Geflügelsalat', 'Feinkostsalat'], c: 5, l: 'r', why: 'Fleischsalat ohne Konservierungsstoffe: ' + W_INF, src: F },

  // ---------- Fisch ----------
  { n: 'Seelachs', a: ['Fisch', 'Fisch allgemein', 'Alaska-Seelachs'], c: 6, l: 'g', why: 'Frischer Seefisch ist empfehlenswert. Liefert viel Jod.', tip: 'Gut durchgaren.', src: F, p: 150, nut: [100, 22, 6, 0.7, 170, 15, 30, 250, 3.5, 0, 0.5, 0, 1] },
  { n: 'Kabeljau', a: ['Dorsch', 'Schellfisch', 'Seefisch'], c: 6, l: 'g', why: 'Frischer Seefisch ist empfehlenswert. Liefert viel Jod.', tip: 'Gut durchgaren.', src: F, p: 150, nut: [95, 21, 10, 0.5, 170, 20, 30, 200, 1.0, 0, 0.5, 1, 1] },
  { n: 'Lachs gegart', a: ['Lachs', 'Lachsfilet', 'Ofenlachs'], c: 6, l: 'g', why: 'Durchgegarter Lachs liefert viel Omega-3 (DHA) für das Gehirn des Babys.', tip: 'Nur gegart. Kein Räucherlachs, kein Graved Lachs, kein Sushi.', src: B, p: 125, nut: [210, 22, 25, 0.5, 35, 13, 30, 1500, 3.0, 0, 0.5, 0, 16] },
  { n: 'Hering gebraten', a: ['Hering', 'Brathering', 'Makrele gegart', 'Makrele'], c: 6, l: 'g', why: 'Fettreicher Seefisch, durchgegart, liefert viel Omega-3 (DHA).', tip: 'Nur gegart. Kein Matjes, keine geräucherte Makrele.', src: B, p: 125, nut: [230, 19, 7, 1.1, 40, 35, 30, 1100, 11, 0, 1, 0, 25] },
  { n: 'Forelle gegart', a: ['Forelle', 'Saibling'], c: 6, l: 'g', why: 'Durchgegarter Fisch ist in Ordnung.', tip: 'Keine geräucherte Forelle.', src: B, p: 125, nut: [140, 20, 15, 0.4, 4, 20, 25, 500, 4, 0, 0.5, 0, 18] },
  { n: 'Fischstäbchen', a: ['panierter Fisch', 'Backfisch', 'frittierter Fisch', 'Fish and Chips', 'Bismarckhering in Öl', 'Fisch in Öl', 'Sardinen in Öl', 'Ölsardinen'], c: 6, l: 'y', why: 'In Öl eingelegter oder panierter/frittierter Fisch: ' + W_ARM, src: F, p: 150, nut: [200, 13, 10, 0.6, 100, 25, 25, 150, 1.0, 1, 0.5, 0, 1] },
  { n: 'Fischsalat mit Mayonnaise', a: ['Thunfischsalat', 'Krabbensalat', 'Heringssalat'], c: 6, l: 'y', why: 'Wenn, dann nur mit Mayonnaise ohne rohes Ei und mit Konservierungsmitteln (gekaufte Ware).', src: F },
  { n: 'Roher Fisch', a: ['Sushi', 'Sashimi', 'Ceviche', 'Austern', 'Muscheln roh', 'Shrimps roh', 'Garnelen roh', 'Kaviar', 'Graved Lachs', 'Tatar vom Lachs', 'Poke'], c: 6, l: 'r', why: 'Roher Fisch: ' + W_INF + ' (Listerien)', tip: 'Vegetarisches Sushi oder Sushi mit durchgegartem Fisch ist in Ordnung.', src: F },
  { n: 'Räucherfisch', a: ['Räucherlachs', 'geräucherter Lachs', 'Kieler Sprotten', 'Schillerlocken', 'geräucherte Forelle', 'geräucherte Makrele', 'Bückling', 'Aal geräuchert'], c: 6, l: 'r', why: 'Räucherfisch: ' + W_INF + ' (Listerien)', tip: 'Heiß gegart, z. B. in einer Quiche oder Pasta durcherhitzt, ist das Risiko gebannt.', src: F },
  { n: 'Matjes', a: ['Matjeshering', 'Rollmops'], c: 6, l: 'r', why: 'Matjes ist roh eingelegter Hering: ' + W_INF, src: F },
  { n: 'Thunfisch', a: ['Thunfisch Dose', 'Thunfischsteak', 'Tuna'], c: 6, l: 'r', why: 'Kann durch Methylquecksilber belastet sein.', tip: 'Andere aktuelle Quellen erlauben kleine Mengen Dosenthunfisch. Hier gilt der Flyer.', src: F },
  { n: 'Rotbarsch', a: ['Barsch', 'Hecht', 'Heilbutt', 'Seeteufel', 'Steinbeißer', 'Schwertfisch', 'Hai'], c: 6, l: 'r', why: 'Diese Fische können durch Methylquecksilber belastet sein.', src: F },

  // ---------- Nüsse, Samen, Öle ----------
  { n: 'Walnüsse', a: ['Nüsse', 'Haselnüsse', 'Cashews'], c: 7, l: 'g', why: 'Gute Fette, Magnesium und Folat.', src: B, p: 25, nut: [660, 15, 80, 2.5, 3, 90, 130, 0, 0, 6, 3, 2, 0] },
  { n: 'Mandeln', c: 7, l: 'g', why: 'Viel Calcium und Magnesium.', src: B, p: 25, nut: [600, 21, 45, 3.7, 2, 250, 270, 0, 0, 11, 3.1, 0, 0] },
  { n: 'Kürbiskerne', a: ['Sonnenblumenkerne', 'Kerne'], c: 7, l: 'g', why: 'Viel Eisen und Magnesium.', src: B, p: 20, nut: [560, 30, 60, 8.8, 1, 45, 500, 0, 0, 6, 7.5, 2, 0] },
  { n: 'Leinsamen', a: ['Chiasamen', 'Chia'], c: 7, l: 'g', why: 'Ballaststoffe und pflanzliches Omega-3.', tip: 'Viel trinken dazu.', src: B, p: 10, nut: [530, 18, 90, 5.7, 1, 250, 390, 0, 0, 27, 4.3, 1, 0] },
  { n: 'Sesam', a: ['Tahin', 'Tahini'], c: 7, l: 'g', why: 'Viel Calcium und Eisen.', src: B, p: 10, nut: [600, 18, 95, 10, 1, 800, 350, 0, 0, 11, 7.8, 0, 0] },
  { n: 'Rapsöl', a: ['Olivenöl', 'Öl', 'Leinöl', 'Walnussöl'], c: 7, l: 'g', why: 'Gute pflanzliche Fette.', src: B, p: 10, nut: [880, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { n: 'Tofu', a: ['Tempeh', 'Sojaprodukte'], c: 7, l: 'g', why: 'Pflanzliches Eiweiß, Calcium und Eisen.', src: B, p: 100, nut: [120, 13, 20, 2.5, 1, 250, 65, 0, 0, 0.5, 1.5, 0, 0] },

  // ---------- Getränke (nicht im Flyer) ----------
  { n: 'Wasser', a: ['Mineralwasser', 'Leitungswasser', 'Sprudel'], c: 8, l: 'g', why: 'Das beste Getränk in der Schwangerschaft.', src: B },
  { n: 'Kaffee', a: ['Espresso', 'Cappuccino', 'Latte Macchiato', 'Koffein'], c: 8, l: 'y', why: 'Bis 200 mg Koffein am Tag gelten als unbedenklich, das sind etwa 2 große Tassen Kaffee. Ab 300 mg steigt das Risiko deutlich.', tip: 'Koffein aus Tee, Cola und Schokolade zählt mit.', src: B },
  { n: 'Schwarzer Tee', a: ['Grüner Tee', 'Tee', 'Matcha', 'Eistee'], c: 8, l: 'y', why: 'Enthält Koffein. Zählt zu den 200 mg Koffein pro Tag.', tip: 'Tee hemmt die Eisenaufnahme. Nicht direkt zum Essen trinken.', src: B },
  { n: 'Kräutertee', a: ['Pfefferminztee', 'Kamillentee', 'Fencheltee', 'Früchtetee', 'Ingwertee', 'Himbeerblättertee'], c: 8, l: 'y', why: 'In normalen Mengen meist unproblematisch. Manche Kräuter sollen in großen Mengen gemieden werden.', tip: 'Sorten abwechseln und keine Literwaren einer Sorte. Himbeerblättertee erst kurz vor der Geburt und mit der Hebamme absprechen. Diese Angabe stammt nicht aus einer amtlichen Quelle.', src: 'allgemeiner Hinweis' },
  { n: 'Cola', a: ['Limonade', 'Softdrink', 'Fanta', 'Sprite'], c: 8, l: 'y', why: 'Viel Zucker, Cola enthält außerdem Koffein.', src: B },
  { n: 'Energydrink', a: ['Red Bull', 'Monster'], c: 8, l: 'r', why: 'Energydrinks sollten in der Schwangerschaft komplett gemieden werden.', src: B },
  { n: 'Alkohol', a: ['Bier', 'Wein', 'Sekt', 'Prosecco', 'Schnaps', 'Cocktail', 'Aperol', 'Glühwein', 'Likör', 'Radler'], c: 8, l: 'r', why: 'Alkohol kann dem Baby dauerhaft schaden. Es gibt keine sichere Menge.', tip: 'Alkoholfreies Bier enthält oft noch Spuren von Alkohol. „0,0 %“ ist die sichere Wahl.', src: B },

  // ---------- Sonstiges (nicht im Flyer) ----------
  { n: 'Jodsalz', a: ['Salz', 'Speisesalz'], c: 9, l: 'g', why: 'Jodsalz hilft beim erhöhten Jodbedarf.', tip: 'Trotzdem sparsam salzen. Jod zusätzlich als Tablette nach Absprache mit der Ärztin.', src: B, p: 1, nut: [0, 0, 0, 0, 20, 0, 0, 0, 0, 0, 0, 0, 0] },
  { n: 'Dunkle Schokolade', a: ['Schokolade', 'Zartbitter'], c: 9, l: 'y', why: 'Enthält Zucker, Fett und etwas Koffein.', src: B, p: 20, nut: [550, 8, 10, 8, 1, 60, 170, 0, 0, 10, 3.3, 0, 0] },
  { n: 'Gummibärchen', a: ['Süßigkeiten', 'Bonbons', 'Fruchtgummi'], c: 9, l: 'y', why: 'Viel Zucker und kaum Nährstoffe.', src: B, p: 30, nut: [340, 7, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { n: 'Lakritze', a: ['Lakritz', 'Salmiak'], c: 9, l: 'y', why: 'Größere Mengen regelmäßig zu essen, sollte man meiden.', src: B },
  { n: 'Mohn', a: ['Mohnkuchen', 'Mohnschnecke', 'Mohnbrötchen'], c: 9, l: 'y', why: 'Kleine Mengen wie auf einem Brötchen sind unbedenklich. Große Mengen wie im Mohnkuchen meiden.', src: B },
  { n: 'Algen', a: ['Nori', 'Seetang', 'Algentabletten', 'Wakame', 'Kombu'], c: 9, l: 'r', why: 'Getrocknete Algen können extrem viel Jod enthalten.', tip: 'Eine dünne Nori-Lage um vegetarisches Sushi ist meist kein Problem. Algenprodukte und -präparate meiden.', src: B },
  { n: 'Honig', c: 9, l: 'g', why: 'Für Schwangere unbedenklich, da Erwachsene den Erreger von Säuglingsbotulismus vertragen.', tip: 'Viel Zucker, also sparsam. Erst Babys unter einem Jahr dürfen keinen Honig bekommen.', src: 'allgemeiner Hinweis' },
];

// Mahlzeiten-Ideen für die Wochenvorschläge. items: [Name des Lebensmittels, Gramm]
export const MEAL_IDEAS = [
  { n: 'Haferflocken mit Joghurt, Beeren und Walnüssen', t: 'Frühstück', items: [['Haferflocken', 50], ['Naturjoghurt', 150], ['Erdbeeren', 100], ['Walnüsse', 15]] },
  { n: 'Vollkornbrot mit Hüttenkäse, Gurke und Paprika', t: 'Frühstück', items: [['Vollkornbrot', 100], ['Hüttenkäse', 50], ['Gurke', 50], ['Paprika', 60]] },
  { n: 'Festes Rührei mit Spinat auf Vollkornbrot', t: 'Frühstück', items: [['Rührei durchgegart', 120], ['Spinat', 80], ['Vollkornbrot', 50]] },
  { n: 'Quark mit Leinsamen, Kiwi und Mandeln', t: 'Frühstück', items: [['Magerquark', 150], ['Leinsamen', 10], ['Kiwi', 80], ['Mandeln', 15]] },
  { n: 'Linsen-Dal mit Naturreis und Spinat', t: 'Mittag/Abend', items: [['Linsen', 150], ['Naturreis', 150], ['Spinat', 100], ['Rapsöl', 10]] },
  { n: 'Ofenlachs mit Kartoffeln und Brokkoli', t: 'Mittag/Abend', items: [['Lachs gegart', 125], ['Kartoffeln', 200], ['Brokkoli', 150], ['Rapsöl', 5]] },
  { n: 'Seelachs mit Kartoffeln und Erbsen', t: 'Mittag/Abend', items: [['Seelachs', 150], ['Kartoffeln', 200], ['Erbsen', 120]] },
  { n: 'Rindergulasch mit Vollkornnudeln und Paprika', t: 'Mittag/Abend', items: [['Rindfleisch durchgebraten', 130], ['Vollkornnudeln', 180], ['Paprika', 100], ['Rapsöl', 5]] },
  { n: 'Hähnchen-Gemüse-Pfanne mit Quinoa', t: 'Mittag/Abend', items: [['Hähnchenbrust', 130], ['Quinoa', 150], ['Brokkoli', 100], ['Karotte', 80], ['Rapsöl', 10]] },
  { n: 'Kichererbsen-Curry mit Naturreis', t: 'Mittag/Abend', items: [['Kichererbsen', 150], ['Naturreis', 150], ['Tomate', 100], ['Spinat', 60]] },
  { n: 'Grünkohl mit Kartoffeln und Schweinefilet', t: 'Mittag/Abend', items: [['Grünkohl', 200], ['Kartoffeln', 200], ['Schweinefilet', 100]] },
  { n: 'Gebratener Hering mit Kartoffeln und Feldsalat', t: 'Mittag/Abend', items: [['Hering gebraten', 125], ['Kartoffeln', 200], ['Feldsalat', 50]] },
  { n: 'Tofu-Pfanne mit Sesam und Vollkornreis', t: 'Mittag/Abend', items: [['Tofu', 150], ['Naturreis', 150], ['Paprika', 100], ['Sesam', 10], ['Brokkoli', 100]] },
  { n: 'Feldsalat mit Kürbiskernen, Ei und Vollkornbrot', t: 'Abendbrot', items: [['Feldsalat', 80], ['Kürbiskerne', 20], ['Hart gekochtes Ei', 60], ['Vollkornbrot', 50]] },
  { n: 'Vollkornbrot mit Emmentaler und Tomate', t: 'Abendbrot', items: [['Vollkornbrot', 100], ['Emmentaler', 30], ['Tomate', 100]] },
  { n: 'Hummus mit Gemüsesticks und Vollkornbrot', t: 'Snack', items: [['Kichererbsen', 80], ['Karotte', 100], ['Paprika', 80], ['Vollkornbrot', 50]] },
  { n: 'Getrocknete Aprikosen und Mandeln', t: 'Snack', items: [['Getrocknete Aprikosen', 30], ['Mandeln', 20]] },
];
