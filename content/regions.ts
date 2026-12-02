// Learning regions: 5 per country, each with one video and one 10-task quiz.
// Quiz text is German (A1–A2) and transcribed verbatim from "India_Germany_100_Quizfragen.pdf",
// answers taken from its answer key. 8 MCQs (1 point each) + 2 matching tasks
// (1 point each, only when all 4 pairs are right) = 10 points.
import type { Country, Photo } from "./destinations";

export type Mcq = { q: string; options: [string, string, string, string]; answer: number };
export type Matching = {
  prompt: string;
  terms: [string, string, string, string];
  choices: [string, string, string, string];
  /** key[i] = index into `choices` that matches terms[i] */
  key: [number, number, number, number];
};
export type Quiz = { mcq: Mcq[]; matching: [Matching, Matching] };

export type Region = {
  slug: string;
  country: Country;
  name: string;
  nameDe: string;
  /** States / focus covered, from the PDF subtitle */
  covers: string;
  image: Photo;
  /** YouTube video id (unlisted upload). Missing → "video coming soon". */
  youtubeId?: string;
  quiz: Quiz;
};

export const PASS_MARK = 6;
export const QUIZ_TOTAL = 10;

const L = { A: 0, B: 1, C: 2, D: 3 } as const;
type Letter = keyof typeof L;

/** Build MCQs from [question, A, B, C, D] rows plus the answer-key letters. */
function mcqs(rows: [string, string, string, string, string][], key: string): Mcq[] {
  const letters = key.split(",").map((s) => s.trim() as Letter);
  if (letters.length !== rows.length) throw new Error("MCQ key length mismatch");
  return rows.map(([q, a, b, c, d], i) => ({ q, options: [a, b, c, d], answer: L[letters[i]] }));
}

/** Build a matching task from 4 terms, 4 choices (A–D) and a key like "1-B, 2-D, 3-A, 4-C". */
function match(
  prompt: string,
  terms: Matching["terms"],
  choices: Matching["choices"],
  key: string,
): Matching {
  const k = key.split(",").map((p) => L[p.trim().split("-")[1] as Letter]);
  return { prompt, terms, choices, key: k as Matching["key"] };
}

const img = (slug: string, alt: string): Photo => ({ src: `/images/destinations/${slug}.webp`, alt });

export const regions: Region[] = [
  // ───────────────────────── India ─────────────────────────
  {
    slug: "north",
    country: "india",
    name: "North India",
    nameDe: "Nordindien",
    covers: "Jammu und Kashmir, Himachal Pradesh, Punjab, Haryana, Uttarakhand, Uttar Pradesh und Rajasthan",
    image: img("himachal", "The Spiti River winding through a wide, barren Himalayan valley in Himachal Pradesh"),
    quiz: {
      mcq: mcqs(
        [
          ["Welche Stadt ist die Hauptstadt von Rajasthan?", "Jaipur", "Mumbai", "Chennai", "Kolkata"],
          ["In welchem Bundesstaat liegt das Taj Mahal?", "Punjab", "Uttar Pradesh", "Haryana", "Himachal Pradesh"],
          ["Welche Berge liegen in Nordindien?", "Alpen", "Himalaya", "Anden", "Rocky Mountains"],
          ["Welche Stadt ist für den Goldenen Tempel bekannt?", "Amritsar", "Lucknow", "Jaipur", "Dehradun"],
          ["Welcher Fluss ist ein wichtiger Fluss in Nordindien?", "Ganges", "Nil", "Amazonas", "Rhein"],
          ["Welche Stadt ist die Hauptstadt von Uttar Pradesh?", "Agra", "Lucknow", "Shimla", "Jaipur"],
          ["Welcher Bundesstaat ist für seine Berge und Apfelplantagen bekannt?", "Himachal Pradesh", "Haryana", "Punjab", "Uttar Pradesh"],
          ["Welche Stadt ist die Hauptstadt von Uttarakhand?", "Dehradun", "Bhopal", "Patna", "Surat"],
        ],
        "A, B, B, A, A, B, A, A",
      ),
      matching: [
        match(
          "Ordne die Städte ihren Bundesstaaten zu.",
          ["Jaipur", "Shimla", "Amritsar", "Dehradun"],
          ["Punjab", "Rajasthan", "Uttarakhand", "Himachal Pradesh"],
          "1-B, 2-D, 3-A, 4-C",
        ),
        match(
          "Ordne die Sehenswürdigkeiten den Orten zu.",
          ["Taj Mahal", "Goldener Tempel", "Hawa Mahal", "Mall Road"],
          ["Amritsar", "Agra", "Jaipur", "Shimla"],
          "1-B, 2-A, 3-C, 4-D",
        ),
      ],
    },
  },
  {
    slug: "west-central",
    country: "india",
    name: "West & Central India",
    nameDe: "West- und Zentralindien",
    covers: "Maharashtra, Gujarat, Goa, Madhya Pradesh und Rajasthan",
    image: img("goa", "The crescent of Palolem Beach in South Goa, lined with palm trees"),
    quiz: {
      mcq: mcqs(
        [
          ["Welche Stadt ist die Hauptstadt von Maharashtra?", "Pune", "Mumbai", "Nagpur", "Nashik"],
          ["Wo befindet sich das Gateway of India?", "Goa", "Mumbai", "Bhopal", "Jaipur"],
          ["Welcher Bundesstaat ist für seine Strände bekannt?", "Madhya Pradesh", "Goa", "Haryana", "Punjab"],
          ["In welchem Bundesstaat befindet sich die Statue of Unity?", "Gujarat", "Maharashtra", "Rajasthan", "Goa"],
          ["Welche Stadt ist die Hauptstadt von Gujarat?", "Surat", "Ahmedabad", "Gandhinagar", "Vadodara"],
          ["Welche Stadt ist die Hauptstadt von Madhya Pradesh?", "Indore", "Bhopal", "Gwalior", "Jabalpur"],
          ["Welches Fest ist besonders für Gujarat bekannt?", "Navratri", "Onam", "Bihu", "Pongal"],
          ["Welche Stadt in Maharashtra ist für ihre IT- und Bildungszentren bekannt?", "Pune", "Panaji", "Jaipur", "Bhopal"],
        ],
        "B, B, B, A, C, B, A, A",
      ),
      matching: [
        match(
          "Ordne die Städte ihren Bundesstaaten zu.",
          ["Mumbai", "Panaji", "Bhopal", "Gandhinagar"],
          ["Gujarat", "Madhya Pradesh", "Maharashtra", "Goa"],
          "1-C, 2-D, 3-B, 4-A",
        ),
        match(
          "Ordne die Sehenswürdigkeiten den Orten zu.",
          ["Gateway of India", "Statue of Unity", "Dudhsagar-Wasserfälle", "Mandu-Festung"],
          ["Kevadia", "Mumbai", "Goa", "Mandu, Madhya Pradesh"],
          "1-B, 2-A, 3-C, 4-D",
        ),
      ],
    },
  },
  {
    slug: "south",
    country: "india",
    name: "South India",
    nameDe: "Südindien",
    covers: "Karnataka, Kerala, Andhra Pradesh, Tamil Nadu und Telangana",
    image: img("kerala", "Traditional houseboats moored on palm-fringed Kerala backwaters"),
    quiz: {
      mcq: mcqs(
        [
          ["Welche Stadt ist die Hauptstadt von Karnataka?", "Bengaluru", "Chennai", "Kochi", "Hyderabad"],
          ["Welcher Bundesstaat ist für seine Backwaters bekannt?", "Telangana", "Kerala", "Andhra Pradesh", "Karnataka"],
          ["Welche Sprache spricht man hauptsächlich in Tamil Nadu?", "Hindi", "Tamil", "Marathi", "Punjabi"],
          ["Welche Stadt ist die Hauptstadt von Telangana?", "Hyderabad", "Mysuru", "Kochi", "Vijayawada"],
          ["Welcher Bundesstaat ist für seine Kaffeeplantagen bekannt?", "Karnataka", "Punjab", "Haryana", "Rajasthan"],
          ["Welche Stadt ist die Hauptstadt von Tamil Nadu?", "Bengaluru", "Chennai", "Thiruvananthapuram", "Amaravati"],
          ["Welcher Tanz ist traditionell in Kerala?", "Kathakali", "Bhangra", "Garba", "Ghoomar"],
          ["Welches Gewässer liegt östlich von Südindien?", "Arabisches Meer", "Golf von Bengalen", "Rotes Meer", "Mittelmeer"],
        ],
        "A, B, B, A, A, B, A, B",
      ),
      matching: [
        match(
          "Ordne die Städte ihren Bundesstaaten zu.",
          ["Bengaluru", "Chennai", "Hyderabad", "Thiruvananthapuram"],
          ["Kerala", "Telangana", "Tamil Nadu", "Karnataka"],
          "1-D, 2-C, 3-B, 4-A",
        ),
        match(
          "Ordne die Sehenswürdigkeiten den Orten zu.",
          ["Mysore Palace", "Charminar", "Meenakshi-Tempel", "Backwaters"],
          ["Mysuru", "Hyderabad", "Madurai", "Kerala"],
          "1-A, 2-B, 3-C, 4-D",
        ),
      ],
    },
  },
  {
    slug: "east",
    country: "india",
    name: "East India",
    nameDe: "Ostindien",
    covers: "Westbengalen, Odisha, Assam, Jharkhand und Arunachal Pradesh",
    image: {
      src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Konark_Sun_Temple_%2880031%29.jpg/1920px-Konark_Sun_Temple_%2880031%29.jpg",
      thumb:
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Konark_Sun_Temple_%2880031%29.jpg/960px-Konark_Sun_Temple_%2880031%29.jpg",
      alt: "The carved stone Konark Sun Temple in Odisha",
      credit: "Aliva Sahoo",
      license: "CC BY-SA 4.0",
      page: "https://commons.wikimedia.org/wiki/File:Konark_Sun_Temple_(80031).jpg",
    },
    quiz: {
      mcq: mcqs(
        [
          ["Welche Stadt ist die Hauptstadt von Westbengalen?", "Kolkata", "Guwahati", "Ranchi", "Bhubaneswar"],
          ["Welcher Bundesstaat ist für seinen Tee bekannt?", "Assam", "Goa", "Haryana", "Kerala"],
          ["In welchem Bundesstaat befindet sich der Sonnentempel von Konark?", "Jharkhand", "Odisha", "Assam", "Westbengalen"],
          ["Welche Tierart ist besonders für den Kaziranga-Nationalpark bekannt?", "Löwe", "Indisches Panzernashorn", "Kamel", "Panda"],
          ["Welche Stadt ist die Hauptstadt von Assam?", "Dispur", "Kolkata", "Ranchi", "Itanagar"],
          ["Welcher Bundesstaat liegt im Nordosten Indiens und hat viele Berge?", "Arunachal Pradesh", "Gujarat", "Maharashtra", "Rajasthan"],
          ["Welche Stadt ist die Hauptstadt von Jharkhand?", "Ranchi", "Panaji", "Jaipur", "Chennai"],
          ["Welcher berühmte Fluss fließt durch Assam?", "Ganges", "Brahmaputra", "Yamuna", "Godavari"],
        ],
        "A, A, B, B, A, A, A, B",
      ),
      matching: [
        match(
          "Ordne die Städte ihren Bundesstaaten zu.",
          ["Kolkata", "Bhubaneswar", "Ranchi", "Itanagar"],
          ["Arunachal Pradesh", "Jharkhand", "Westbengalen", "Odisha"],
          "1-C, 2-D, 3-B, 4-A",
        ),
        match(
          "Ordne die Sehenswürdigkeiten den Bundesstaaten zu.",
          ["Konark-Sonnentempel", "Kaziranga-Nationalpark", "Victoria Memorial", "Tawang-Kloster"],
          ["Assam", "Odisha", "Arunachal Pradesh", "Westbengalen"],
          "1-B, 2-A, 3-D, 4-C",
        ),
      ],
    },
  },
  {
    slug: "delhi",
    country: "india",
    name: "Delhi",
    nameDe: "Delhi – die Hauptstadt Indiens",
    covers: "Delhi und Neu-Delhi: Geschichte, Kultur und wichtige Sehenswürdigkeiten",
    image: img("delhi", "An octagonal Mughal-era tomb with a domed roof in the gardens of Humayun's Tomb, Delhi"),
    quiz: {
      mcq: mcqs(
        [
          ["Was ist die Hauptstadt Indiens?", "Mumbai", "Neu-Delhi", "Kolkata", "Chennai"],
          ["Welches berühmte Denkmal befindet sich in Delhi?", "India Gate", "Gateway of India", "Charminar", "Hawa Mahal"],
          ["Wer ließ das Rote Fort in Delhi bauen?", "Akbar", "Shah Jahan", "Ashoka", "Humayun"],
          ["Welche Sprache wird in Delhi häufig gesprochen?", "Hindi", "Tamil", "Malayalam", "Kannada"],
          ["Wo befindet sich das Parlament von Indien?", "Jaipur", "Neu-Delhi", "Mumbai", "Hyderabad"],
          ["Welches Denkmal ist für seinen hohen Turm bekannt?", "Qutub Minar", "India Gate", "Lotus-Tempel", "Rotes Fort"],
          ["Welcher Tempel hat die Form einer Lotusblume?", "Akshardham", "Lotus-Tempel", "Goldener Tempel", "Meenakshi-Tempel"],
          ["Welcher Fluss fließt durch Delhi?", "Yamuna", "Narmada", "Kaveri", "Tapi"],
        ],
        "B, A, B, A, B, A, B, A",
      ),
      matching: [
        match(
          "Ordne die Sehenswürdigkeiten den Beschreibungen zu.",
          ["India Gate", "Rotes Fort", "Qutub Minar", "Lotus-Tempel"],
          ["Lotusförmiges Gebäude", "Kriegsdenkmal", "Historische Festung", "Hoher Turm"],
          "1-B, 2-C, 3-D, 4-A",
        ),
        match(
          "Ordne die Orte ihren Bedeutungen zu.",
          ["Rashtrapati Bhavan", "Sansad Bhavan", "India Gate", "Qutub Minar"],
          ["Parlament", "Präsidentenresidenz", "Historisches Minarett", "Kriegsdenkmal"],
          "1-B, 2-A, 3-D, 4-C",
        ),
      ],
    },
  },

  // ───────────────────────── Germany ─────────────────────────
  {
    slug: "berlin",
    country: "germany",
    name: "Berlin",
    nameDe: "Berlin – die Hauptstadt Deutschlands",
    covers: "Berlin: Geschichte, Politik, Kultur und wichtige Sehenswürdigkeiten",
    image: img("berlin", "The Brandenburg Gate in Berlin in soft morning light"),
    quiz: {
      mcq: mcqs(
        [
          ["Was ist die Hauptstadt von Deutschland?", "München", "Berlin", "Hamburg", "Frankfurt"],
          ["Welches berühmte Tor befindet sich in Berlin?", "Brandenburger Tor", "Holstentor", "Kölner Dom", "Schloss Neuschwanstein"],
          ["Welches Gebäude ist der Sitz des deutschen Parlaments?", "Berliner Dom", "Reichstagsgebäude", "Fernsehturm", "Schloss Bellevue"],
          ["Welcher Fluss fließt durch Berlin?", "Rhein", "Elbe", "Spree", "Donau"],
          ["Wie heißt der berühmte Fernsehturm in Berlin?", "Berliner Fernsehturm", "Frankfurter Turm", "Münchner Turm", "Hamburger Turm"],
          ["Wie war Berlin bis zum Mauerfall 1989?", "Eine geteilte Stadt", "Eine kleine Insel", "Ein Dorf", "Eine Hafenstadt"],
          ["Welches Denkmal erinnert an die Berliner Mauer?", "East Side Gallery", "Kölner Dom", "Schloss Sanssouci", "Marienplatz"],
          ["Welche Währung benutzt man in Berlin?", "Dollar", "Euro", "Pfund", "Yen"],
        ],
        "B, A, B, C, A, A, A, B",
      ),
      matching: [
        match(
          "Ordne die Sehenswürdigkeiten ihren Beschreibungen zu.",
          ["Brandenburger Tor", "Reichstag", "Fernsehturm", "East Side Gallery"],
          ["Parlament", "Historisches Tor", "Fernsehturm", "Kunst an der Berliner Mauer"],
          "1-B, 2-A, 3-C, 4-D",
        ),
        match(
          "Ordne die Orte ihren Bedeutungen zu.",
          ["Berlin", "Spree", "Reichstag", "Museumsinsel"],
          ["Deutsches Parlament", "Hauptstadt", "Fluss", "Museen"],
          "1-B, 2-C, 3-A, 4-D",
        ),
      ],
    },
  },
  {
    slug: "north",
    country: "germany",
    name: "North Germany",
    nameDe: "Norddeutschland",
    covers: "Schleswig-Holstein, Hamburg, Bremen, Niedersachsen und Mecklenburg-Vorpommern",
    image: img("hamburg", "Red-brick warehouses of Hamburg's Speicherstadt lit up along a canal at dusk"),
    quiz: {
      mcq: mcqs(
        [
          ["Welche Stadt ist für ihren großen Hafen bekannt?", "Hamburg", "München", "Stuttgart", "Dresden"],
          ["Welche Stadt ist die Hauptstadt von Niedersachsen?", "Bremen", "Hannover", "Kiel", "Rostock"],
          ["Welche Stadt ist für die Bremer Stadtmusikanten bekannt?", "Hamburg", "Lübeck", "Bremen", "Kiel"],
          ["Welche Stadt ist die Hauptstadt von Schleswig-Holstein?", "Kiel", "Schwerin", "Hannover", "Bremen"],
          ["Welches Meer liegt im Norden Deutschlands?", "Mittelmeer", "Nordsee", "Schwarzes Meer", "Rotes Meer"],
          ["Welche Stadt ist die Hauptstadt von Mecklenburg-Vorpommern?", "Rostock", "Schwerin", "Hamburg", "Lübeck"],
          ["Was ist die Elbphilharmonie?", "Ein Museum", "Ein Konzertgebäude", "Ein Schloss", "Ein Bahnhof"],
          ["Welche Spezialität ist in Norddeutschland besonders beliebt?", "Fischbrötchen", "Pizza", "Tacos", "Sushi"],
        ],
        "A, B, C, A, B, B, B, A",
      ),
      matching: [
        match(
          "Ordne die Städte ihren Bundesländern zu.",
          ["Hamburg", "Hannover", "Kiel", "Schwerin"],
          ["Niedersachsen", "Schleswig-Holstein", "Hamburg", "Mecklenburg-Vorpommern"],
          "1-C, 2-A, 3-B, 4-D",
        ),
        match(
          "Ordne die Sehenswürdigkeiten den Städten zu.",
          ["Bremer Stadtmusikanten", "Elbphilharmonie", "Holstentor", "Herrenhäuser Gärten"],
          ["Hamburg", "Bremen", "Lübeck", "Hannover"],
          "1-B, 2-A, 3-C, 4-D",
        ),
      ],
    },
  },
  {
    slug: "west",
    country: "germany",
    name: "Western Germany",
    nameDe: "Westdeutschland",
    covers: "Nordrhein-Westfalen, Rheinland-Pfalz und Saarland",
    image: img("cologne", "Cologne Cathedral's twin spires rising behind the Hohenzollern Bridge over the Rhine"),
    quiz: {
      mcq: mcqs(
        [
          ["Welche Stadt ist die Hauptstadt von Nordrhein-Westfalen?", "Köln", "Düsseldorf", "Bonn", "Dortmund"],
          ["Welcher berühmte Dom befindet sich in Köln?", "Berliner Dom", "Kölner Dom", "Aachener Dom", "Mainzer Dom"],
          ["Welche Stadt ist die Hauptstadt von Rheinland-Pfalz?", "Mainz", "Trier", "Koblenz", "Saarbrücken"],
          ["Welche Stadt ist die Hauptstadt des Saarlandes?", "Mainz", "Düsseldorf", "Saarbrücken", "Köln"],
          ["Welcher Fluss fließt durch Köln?", "Rhein", "Spree", "Elbe", "Oder"],
          ["Welche Stadt ist besonders für ihren Karneval bekannt?", "Köln", "Kiel", "Dresden", "Rostock"],
          ["Welche Stadt war früher die Hauptstadt der Bundesrepublik Deutschland und ist für ihre Universität bekannt?", "Bonn", "Bremen", "Schwerin", "Erfurt"],
          ["Welche Spezialität ist besonders mit dem Rheinland verbunden?", "Rheinischer Sauerbraten", "Sushi", "Paella", "Tacos"],
        ],
        "B, B, A, C, A, A, A, A",
      ),
      matching: [
        match(
          "Ordne die Städte ihrer politischen Bedeutung zu.",
          ["Düsseldorf", "Mainz", "Saarbrücken", "Bonn"],
          ["Ehemalige Hauptstadt der Bundesrepublik", "Hauptstadt von Nordrhein-Westfalen", "Hauptstadt des Saarlandes", "Hauptstadt von Rheinland-Pfalz"],
          "1-B, 2-D, 3-C, 4-A",
        ),
        match(
          "Ordne die Sehenswürdigkeiten den Städten zu.",
          ["Kölner Dom", "Porta Nigra", "Deutsches Eck", "Ludwigskirche"],
          ["Trier", "Köln", "Saarbrücken", "Koblenz"],
          "1-B, 2-A, 3-D, 4-C",
        ),
      ],
    },
  },
  {
    slug: "south-central",
    country: "germany",
    name: "Southern & Central Germany",
    nameDe: "Süd- und Mitteldeutschland",
    covers: "Hessen, Bayern und Baden-Württemberg",
    image: img("munich", "Marienplatz in Munich with the Neues Rathaus tower and the twin domes of the Frauenkirche"),
    quiz: {
      mcq: mcqs(
        [
          ["Welche Stadt ist die Hauptstadt von Bayern?", "Nürnberg", "München", "Augsburg", "Regensburg"],
          ["Welche Stadt ist die Hauptstadt von Hessen?", "Frankfurt", "Kassel", "Wiesbaden", "Darmstadt"],
          ["Welche Stadt ist die Hauptstadt von Baden-Württemberg?", "Stuttgart", "Heidelberg", "Freiburg", "Mannheim"],
          ["Welches berühmte Schloss liegt in Bayern?", "Schloss Neuschwanstein", "Schloss Sanssouci", "Schloss Bellevue", "Schloss Charlottenburg"],
          ["Welches Fest findet jedes Jahr in München statt?", "Karneval", "Oktoberfest", "Hafengeburtstag", "Rhein in Flammen"],
          ["Welcher Wald ist für Baden-Württemberg bekannt?", "Schwarzwald", "Bayerischer Wald", "Thüringer Wald", "Teutoburger Wald"],
          ["Welche Stadt ist ein wichtiges Finanzzentrum Deutschlands?", "Frankfurt am Main", "Freiburg", "Passau", "Ulm"],
          ["Welches Gebirge liegt teilweise in Bayern?", "Alpen", "Himalaya", "Anden", "Rocky Mountains"],
        ],
        "B, C, A, A, B, A, A, A",
      ),
      matching: [
        match(
          "Ordne die Städte ihren Merkmalen zu.",
          ["München", "Wiesbaden", "Stuttgart", "Frankfurt am Main"],
          ["Wichtiges Finanzzentrum", "Hauptstadt von Bayern", "Hauptstadt von Hessen", "Hauptstadt von Baden-Württemberg"],
          "1-B, 2-C, 3-D, 4-A",
        ),
        match(
          "Ordne die Sehenswürdigkeiten den Orten zu.",
          ["Schloss Neuschwanstein", "Schwarzwald", "Römerberg", "Marienplatz"],
          ["München", "Baden-Württemberg", "Frankfurt am Main", "Schwangau"],
          "1-D, 2-B, 3-C, 4-A",
        ),
      ],
    },
  },
  {
    slug: "east",
    country: "germany",
    name: "Eastern Germany",
    nameDe: "Ostdeutschland",
    covers: "Brandenburg, Sachsen, Thüringen und Sachsen-Anhalt",
    image: img("dresden", "Dresden's Baroque skyline lit up at night along the Elbe river"),
    quiz: {
      mcq: mcqs(
        [
          ["Welche Stadt ist die Hauptstadt von Sachsen?", "Leipzig", "Dresden", "Chemnitz", "Erfurt"],
          ["Welche Stadt ist die Hauptstadt von Thüringen?", "Erfurt", "Weimar", "Jena", "Gera"],
          ["Welche Stadt ist die Hauptstadt von Brandenburg?", "Berlin", "Potsdam", "Cottbus", "Frankfurt (Oder)"],
          ["Welches berühmte Gebäude befindet sich in Dresden?", "Frauenkirche", "Kölner Dom", "Brandenburger Tor", "Elbphilharmonie"],
          ["Welche Stadt ist eng mit Johann Sebastian Bach verbunden?", "Leipzig", "Rostock", "Kiel", "Mainz"],
          ["Welches berühmte Schloss liegt in Potsdam?", "Schloss Neuschwanstein", "Schloss Sanssouci", "Schloss Bellevue", "Schloss Heidelberg"],
          ["Welcher Fluss fließt durch Dresden?", "Elbe", "Rhein", "Spree", "Donau"],
          ["Welche Stadt ist für die Krämerbrücke bekannt?", "Erfurt", "Dresden", "Potsdam", "Leipzig"],
        ],
        "B, A, B, A, A, B, A, A",
      ),
      matching: [
        match(
          "Ordne die Städte ihren Bundesländern zu.",
          ["Dresden", "Erfurt", "Potsdam", "Magdeburg"],
          ["Brandenburg", "Sachsen-Anhalt", "Sachsen", "Thüringen"],
          "1-C, 2-D, 3-A, 4-B",
        ),
        match(
          "Ordne die Sehenswürdigkeiten den Städten zu.",
          ["Frauenkirche", "Krämerbrücke", "Schloss Sanssouci", "Völkerschlachtdenkmal"],
          ["Leipzig", "Dresden", "Potsdam", "Erfurt"],
          "1-B, 2-D, 3-C, 4-A",
        ),
      ],
    },
  },
];

export const regionsByCountry = (c: Country) => regions.filter((r) => r.country === c);
export const getRegion = (country: string, slug: string) =>
  regions.find((r) => r.country === country && r.slug === slug);
export const regionId = (r: Pick<Region, "country" | "slug">) => `${r.country}/${r.slug}`;
export const regionHref = (r: Pick<Region, "country" | "slug">) => `/${r.country}/regions/${r.slug}`;
