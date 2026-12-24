// Coordinates on the illustrated atlas, in a 1200 × 800 viewBox.
export const places = {
  Lindon: [132, 240],
  'The Shire': [297, 261],
  Bree: [383, 241],
  Rivendell: [496, 206],
  Eregion: [444, 336],
  Moria: [544, 305],
  Lothlórien: [650, 359],
  'High Pass': [602, 167],
  Mirkwood: [821, 198],
  'Lake-town': [1001, 159],
  Erebor: [986, 85],
  Isengard: [449, 501],
  'Helm’s Deep': [506, 557],
  Edoras: [629, 544],
  'Amon Hen': [750, 455],
  'Minas Tirith': [803, 581],
  'Mount Doom': [1022, 542],
  'Black Gate': [856, 462],
} as const;
export type Place = keyof typeof places;
export type Work = {
  slug: string;
  title: string;
  kind: 'Book' | 'Film' | 'Series';
  year: number;
  era: string;
  cover: string;
  summary: string;
  stops: [Place, string][];
  related: string[];
};

const poster = (file: string) => 'https://image.tmdb.org/t/p/w342/' + file + '.jpg';
const book = (isbn: string) => 'https://covers.openlibrary.org/b/isbn/' + isbn + '-M.jpg?default=false';
const second = 'Second Age';
const quest = 'T.A. 2941';
const fellowship = 'T.A. 3018–3019';

const fellowshipStops: Work['stops'] = [
  ['The Shire', 'Frodo leaves home.'],
  ['Bree', 'Strider joins the hobbits.'],
  ['Rivendell', 'The Council decides the Ring must be destroyed.'],
  ['Moria', 'Gandalf faces the Balrog.'],
  ['Lothlórien', 'Galadriel gives Frodo a light.'],
  ['Amon Hen', 'The Fellowship breaks.'],
];

const towersStops: Work['stops'] = [
  ['Edoras', 'Théoden recovers his strength.'],
  ['Helm’s Deep', 'Rohan faces Saruman’s army.'],
  ['Isengard', 'The Ents tear down Saruman’s works.'],
  ['Black Gate', 'Frodo and Sam seek another way into Mordor.'],
];

const kingStops: Work['stops'] = [
  ['Minas Tirith', 'Rohan rides to Gondor’s aid.'],
  ['Black Gate', 'Aragorn draws the Eye away.'],
  ['Mount Doom', 'The Ring is destroyed.'],
  ['The Shire', 'The hobbits come home.'],
];

// Main narrative order. Screen dates use the corresponding events in Appendix B.
export const works: Work[] = [
  {
    slug: 'silmarillion',
    title: 'The Silmarillion',
    kind: 'Book',
    year: 1977,
    era: 'Creation – Third Age',
    cover: book('9780261102736'),
    summary:
      'The theft of three jewels drives the Elves into exile and war. Most of Beleriand sinks beneath the sea. The closing account follows the Rings of Power into the lands shown here.',
    stops: [
      ['Eregion', 'The Elven smiths make the Rings of Power.'],
      ['Mount Doom', 'Sauron forges the One Ring in secret.'],
    ],
    related: ['rings-1', 'hobbit'],
  },
  {
    slug: 'rings-1',
    title: 'The Rings of Power · S1',
    kind: 'Series',
    year: 2022,
    era: second,
    cover: poster('zZVQbQV7djOnO8ugeJ8iQKm3I4U'),
    summary:
      'Galadriel hunts for traces of Sauron while Elrond seeks help from the Dwarves. In the Southlands, a buried plan changes the landscape forever.',
    stops: [
      ['Lindon', 'Gil-galad offers Galadriel passage west.'],
      ['Mount Doom', 'The eruption transforms the Southlands.'],
      ['Eregion', 'Celebrimbor makes the Three.'],
    ],
    related: ['silmarillion', 'rings-2'],
  },
  {
    slug: 'rings-2',
    title: 'The Rings of Power · S2',
    kind: 'Series',
    year: 2024,
    era: second,
    cover: poster('eTQLv1sjLhDBPwI2u0qaqV51HWU'),
    summary:
      'Sauron returns to Celebrimbor wearing a new face. As more rings leave the forge, an army closes in on the city of the smiths.',
    stops: [
      ['Moria', 'Durin III takes a ring.'],
      ['Eregion', 'The siege breaks the city.'],
      ['Rivendell', 'Survivors find refuge in the valley.'],
    ],
    related: ['rings-1', 'rings-3'],
  },
  {
    slug: 'rings-3',
    title: 'The Rings of Power · S3',
    kind: 'Series',
    year: 2026,
    era: second,
    cover: poster('bMXWXKM9ydUmMTNvDnYo9QtCBRt'),
    summary:
      'Five years after the fall of Eregion, the war between Sauron and the Elves has spread across Middle-earth. Sauron pursues the means to dominate the other rings.',
    stops: [['Eregion', 'The loss of the smiths’ city marks the start of the five-year gap.']],
    related: ['rings-2', 'silmarillion'],
  },
  {
    slug: 'rohirrim',
    title: 'The War of the Rohirrim',
    kind: 'Film',
    year: 2024,
    era: 'T.A. 2758–2759',
    cover: poster('23WCoDo6wzBfzbX7BGTNwVUqZfi'),
    summary:
      'A marriage proposal ends in bloodshed at the court of Helm Hammerhand. His daughter Héra must keep the people of Rohan alive through a winter siege.',
    stops: [
      ['Edoras', 'Wulf brings war to the capital.'],
      ['Helm’s Deep', 'The Hornburg shelters the survivors.'],
    ],
    related: ['towers', 'two-towers'],
  },
  {
    slug: 'hobbit',
    title: 'The Hobbit',
    kind: 'Book',
    year: 1937,
    era: 'T.A. 2941–2942',
    cover: book('9780547928227'),
    summary:
      'Bilbo signs on as a burglar for thirteen Dwarves. A chance encounter under the mountains gives him a ring whose history he will never fully understand.',
    stops: [
      ['The Shire', 'An unexpected party fills Bag End.'],
      ['Rivendell', 'Elrond reads the moon-letters.'],
      ['High Pass', 'Bilbo finds a ring beneath the mountains.'],
      ['Mirkwood', 'The company escapes in barrels.'],
      ['Lake-town', 'Bard brings down Smaug.'],
      ['Erebor', 'Five armies meet at the mountain.'],
    ],
    related: ['journey', 'smaug', 'armies', 'fellowship'],
  },
  {
    slug: 'journey',
    title: 'An Unexpected Journey',
    kind: 'Film',
    year: 2012,
    era: quest,
    cover: poster('yHA9Fc37VmpUA5UncTxxo3rTGVA'),
    summary:
      'Thorin Oakenshield sets out to recover his kingdom. Bilbo follows him out of the Shire and ends up playing a deadly game of riddles with Gollum.',
    stops: [
      ['The Shire', 'Gandalf recruits Bilbo.'],
      ['Rivendell', 'The company learns when the hidden door can open.'],
      ['High Pass', 'Goblins capture the company.'],
    ],
    related: ['hobbit', 'smaug'],
  },
  {
    slug: 'smaug',
    title: 'The Desolation of Smaug',
    kind: 'Film',
    year: 2013,
    era: quest,
    cover: poster('xQYiXsheRCDBA39DOrmaw1aSpbk'),
    summary:
      'Thorin leads the company through a forest under a spell. Beyond the lake, Bilbo slips through the secret door and wakes the dragon.',
    stops: [
      ['Mirkwood', 'Bilbo rescues the Dwarves from spiders.'],
      ['Lake-town', 'Bard smuggles the company into town.'],
      ['Erebor', 'Bilbo enters the treasure chamber.'],
    ],
    related: ['journey', 'armies', 'hobbit'],
  },
  {
    slug: 'armies',
    title: 'The Battle of the Five Armies',
    kind: 'Film',
    year: 2014,
    era: quest,
    cover: poster('xT98tLqatZPQApyRmlPL12LtiWp'),
    summary:
      'With Smaug gone, the survivors of Lake-town ask Thorin for the share he promised. Bilbo risks his friendship with Thorin to prevent a war.',
    stops: [
      ['Lake-town', 'Smaug attacks the town.'],
      ['Erebor', 'The battle decides the fate of the mountain.'],
      ['The Shire', 'Bilbo returns to Bag End.'],
    ],
    related: ['smaug', 'hobbit', 'ring'],
  },
  {
    slug: 'fellowship',
    title: 'The Fellowship of the Ring',
    kind: 'Book',
    year: 1954,
    era: fellowship,
    cover: book('9780261102354'),
    summary:
      'Frodo inherits Bilbo’s ring. At Rivendell he volunteers to carry it into Mordor, joined by eight companions.',
    stops: fellowshipStops,
    related: ['ring', 'hobbit', 'towers'],
  },
  {
    slug: 'ring',
    title: 'The Fellowship of the Ring',
    kind: 'Film',
    year: 2001,
    era: fellowship,
    cover: poster('6oom5QYQ2yQTMJIbnvbkBL9cHo6'),
    summary:
      'Frodo inherits Bilbo’s ring. At Rivendell he volunteers to carry it into Mordor, joined by eight companions. The film shortens the years between Bilbo’s party and Frodo’s departure.',
    stops: fellowshipStops,
    related: ['fellowship', 'armies', 'two-towers'],
  },
  {
    slug: 'towers',
    title: 'The Two Towers',
    kind: 'Book',
    year: 1954,
    era: 'T.A. 3019',
    cover: book('9780261102361'),
    summary:
      'Aragorn, Legolas and Gimli follow the captured hobbits into Rohan. Farther east, Frodo and Sam take Gollum as their guide.',
    stops: towersStops,
    related: ['two-towers', 'fellowship', 'king'],
  },
  {
    slug: 'two-towers',
    title: 'The Two Towers',
    kind: 'Film',
    year: 2002,
    era: 'T.A. 3019',
    cover: poster('5VTN0pR8gcqV3EPUHHfMGnJYN9L'),
    summary:
      'Aragorn, Legolas and Gimli follow the captured hobbits into Rohan. Farther east, Frodo and Sam take Gollum as their guide. The film intercuts the two journeys and saves the encounter with Shelob for the final film.',
    stops: towersStops,
    related: ['towers', 'ring', 'return'],
  },
  {
    slug: 'king',
    title: 'The Return of the King',
    kind: 'Book',
    year: 1955,
    era: 'T.A. 3019–3021',
    cover: book('9780261102378'),
    summary:
      'As Gondor faces a siege, Aragorn stakes his claim to the throne. Frodo and Sam cross the last stretch of Mordor.',
    stops: kingStops,
    related: ['return', 'towers'],
  },
  {
    slug: 'return',
    title: 'The Return of the King',
    kind: 'Film',
    year: 2003,
    era: 'T.A. 3019–3021',
    cover: poster('rCzpDGLbOoPwLjy3OAm5NUPOTrC'),
    summary:
      'As Gondor faces a siege, Aragorn stakes his claim to the throne. Frodo and Sam cross the last stretch of Mordor. The film follows the hobbits home but omits the book’s battle to reclaim the Shire.',
    stops: kingStops,
    related: ['king', 'two-towers'],
  },
];
