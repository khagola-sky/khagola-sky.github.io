/**
 * What Srimad-Bhagavatam, mostly in Canto 5, tells of each part of its world, retold in
 * plain words from the Sanskrit. Nothing here is a quotation. Where the text is
 * silent, or is read in more than one way, `note` says so. See docs/SOURCES.md.
 */
import { t } from '../ui/text.ts';
import type { LayerId, LightId, LOWER, Ring, UPPER } from './measures.ts';

export type CardId =
  | Ring['id'] | Exclude<LightId, 'sun'> | (typeof LOWER)[number] | (typeof UPPER)[number]['id']
  | 'bharata' | 'lands' | 'meru' | 'under' | 'doubling' | 'islands' | 'sun' | 'ladder' | 'gold' | 'lokaloka' | 'shell' | 'manasottara' | 'ananta' | 'dark' | 'above' | 'eggs' | 'kailasa' | 'svarga' | 'vishnu' | 'vaikuntha' | 'shivaloka' | `layer-${LayerId}` | 'waters' | 'bhur' | 'bhuvar';

export interface Card {
  readonly title: string;
  readonly text: string;
  readonly note?: string;
  /** Chapter and verse in Canto 5. */
  readonly verse?: string;
  /** Book, chapter and verse, where not all of it is from Canto 5. */
  readonly source?: string;
  /** Who painted the picture shown, and where it is kept. */
  readonly art?: string;
}

const COLOURS = t('The colours of the lands are ours. The text does not give them.');
const BRAHMA = t('Painting of Brahma: Chamba, about 1700. Cleveland Museum of Art.');
const HEIGHTS = t('The height is from the Vishnu Purana. It is drawn to scale. The width and look are ours.');
export const TENFOLD = t('The verses say that each layer is ten times the one before, but not how thick the first is. We follow Bhaktivedanta Swami’s commentary, which makes it ten times the egg itself. The colours are ours.');
const ABOVE = t('The text gives heights, not places round the circle, so all are drawn above the Sun.');

export const CARDS: Readonly<Record<CardId, Card>> = {
  bharata: {
    title: t('Bharata, where we stand'),
    text: t('The southernmost of the nine lands of Jambudvipa. The text calls it the field of action: what is done here bears fruit elsewhere. The white wall to the north is Himalaya, and the gold beyond it is Meru.'),
    note: t('The walls are 10 thousand yojanas high and 2 thousand thick. The shapes of their peaks are ours.'),
    verse: '16.8-9, 17.11',
  },
  meru: {
    title: t('Meru, the golden mountain'),
    text: t('It stands at the middle of the world like the heart of a lotus, wider at the top than at the foot: 32 thousand yojanas above, 16 thousand below. On top is Brahma’s golden city, with the cities of the eight guardians round it. There the Ganga comes down and parts into four streams.'),
    note: t('The verse gives its height as one lakh, as much as the island is wide. We take 16 thousand of that to be the root under the ground, as the Vishnu Purana does.'),
    verse: '16.7, 16.28-29, 17.4-9',
  },
  kailasa: {
    title: t('Kailasa, the home of Shiva'),
    text: t('Eight low mountains stand round the foot of Meru, two on each side. Kailasa is one of the two on the south, 18 thousand yojanas long and 2 thousand high. Its peaks are of many jewels, with streams and singing birds. Under a banyan 100 yojanas high the gods found Shiva sitting in peace, the crescent Moon on his brow and sages round him. Vishnu himself says that he, Brahma and Shiva are one.'),
    note: t('Canto 5 gives the mountain its place, and Canto 4 tells of Shiva there. That the two are one is our reading. The white colour is ours.'),
    source: t('Srimad Bhagavatam {0}', '4.6.8-39, 4.7.50-54, 5.16.27'),
    art: t('Painting: Shiva and Devi, Pahari, about 1675. Cleveland Museum of Art.'),
  },
  svarga: {
    title: t('Svarga, the heaven of the gods'),
    text: t('On top of Meru stands the golden city of Brahma, and round it the cities of the eight guardians, with Indra in the east. The Ganga of the sky is the moat of Indra’s city. Its walls are like fire, its gates are crystal, and in the Nandana garden the trees bend with flowers and fruit. Merit brings people here. When it is spent, they fall back to earth.'),
    note: t('Canto 8 describes Indra’s city without saying where it stands. We take it to be the one on Meru. The shapes of the towers are ours. The Vishnu Purana also calls the whole space from the Sun to Dhruva Svarloka.'),
    source: t('Srimad Bhagavatam {0}', '5.16.28-29, 8.15.11-16, 11.10.26'),
  },
  jambu: {
    title: t('Jambudvipa, round as a lotus leaf'),
    text: t('One lakh yojanas across. Eight mountain walls part it into nine lands, each 9 thousand yojanas wide, with Ilavrita round Meru in the middle. The four streams of the Ganga run through it to the salt sea.'),
    note: t('One lakh is 100 thousand. A yojana is not measured here in kilometres, because old books differ on its length.'),
    verse: '16.5-10, 17.5-9',
  },
  lands: {
    title: t('The nine lands'),
    text: t('Bharata, Kimpurusha and Hari lie to the south, Ramyaka, Hiranmaya and Kuru to the north, Bhadrashva to the east, Ketumala to the west, and Ilavrita in the middle. In all but Bharata, people live as if in the Treta age, enjoying the rest of their merit.'),
    note: t('Bhadrashva and Ketumala come out wider than 9 thousand yojanas if the island is round, as drawn.'),
    verse: '16.6-10, 17.11-12',
  },
  under: {
    title: t('Beneath the earth'),
    text: t('Seven worlds lie one under another, 10 thousand yojanas apart. The text calls them heavens in the hollows, finer than heaven itself. No sun reaches them. The gems on the serpents’ hoods give light. Below them all is Ananta, who holds up the earth on one of his thousand heads, where it looks like a mustard seed.'),
    note: t('How wide they are is read in different ways. They are drawn as wide as Jambudvipa.'),
    verse: '24.7-13, 25.1-2',
  },
  atala: { title: t('Atala'), text: t('The first world below. Bala, son of Maya, lives here, the maker of ninety-six kinds of magic.'), verse: '24.16' },
  vitala: { title: t('Vitala'), text: t('The second world below. Shiva is here as Hatakeshvara, with Bhavani and his companions. The river Hataki flows from them, and its gold is worn here.'), verse: '24.17' },
  sutala: { title: t('Sutala'), text: t('The third world below, the home of King Bali, who gave the three worlds to Vamana. Narayana himself stands at his door, mace in hand.'), verse: '24.18, 24.27' },
  talatala: { title: t('Talatala'), text: t('The fourth world below. Maya the Danava, teacher of all magicians, lives here under Shiva’s protection.'), verse: '24.28' },
  mahatala: { title: t('Mahatala'), text: t('The fifth world below, of the many-headed serpents born of Kadru: Kuhaka, Takshaka, Kaliya, Sushena and others.'), verse: '24.29' },
  rasatala: { title: t('Rasatala'), text: t('The sixth world below, of the Daityas and Danavas called Panis, enemies of the gods.'), verse: '24.30' },
  patala: { title: t('Patala'), text: t('The seventh and lowest world, of the lords of the Nagas, with Vasuki first. Some have a thousand heads, and the gems on their hoods drive off the dark.'), verse: '24.31' },
  ananta: {
    title: t('Ananta'),
    text: t('Also called Sankarshana. He lies 30 thousand yojanas below Patala. The whole round of the earth, held on one of his thousand heads, looks like a mustard seed.'),
    note: t('Only some of the thousand heads are drawn, and not to scale with the earth he holds.'),
    verse: '25.1-2',
  },
  doubling: {
    title: t('A sea, then an island, then a sea'),
    text: t('Round Jambudvipa lies the salt sea, one lakh yojanas wide, like a moat. Round that lies the island of Plaksha, two lakh wide, and then a sea just as wide. So it goes on: every island is twice the one before.'),
    verse: '20.2, 20.7',
  },
  islands: {
    title: t('Seven islands, seven seas'),
    text: t('Jambu, Plaksha, Shalmali, Kusha, Krauncha, Shaka and Pushkara. The seas between are of salt water, sugarcane juice, wine, ghee, milk, whey and sweet water. From Meru to the last shore is 253 and a half lakh yojanas.'),
    note: COLOURS,
    verse: '20.2-29',
  },
  salt: { title: t('The salt sea'), text: t('One lakh yojanas wide, as wide as Jambudvipa. It lies round the island like a moat.'), verse: '20.2' },
  plaksha: { title: t('Plaksha'), text: t('Two lakh yojanas wide. A golden plaksha tree gives it its name, and Agni of the seven tongues is there. Its people worship the Sun.'), note: COLOURS, verse: '20.2-5' },
  sugarcane: { title: t('The sea of sugarcane juice'), text: t('Two lakh yojanas wide, as wide as Plaksha.'), verse: '20.7' },
  shalmali: { title: t('Shalmali'), text: t('Four lakh yojanas wide. It is named for its shalmali tree, said to be the home of the king of birds. Its people worship the Moon.'), note: COLOURS, verse: '20.7-12' },
  wine: { title: t('The sea of wine'), text: t('Four lakh yojanas wide, as wide as Shalmali.'), verse: '20.7, 20.13' },
  kusha: { title: t('Kusha'), text: t('Eight lakh yojanas wide. A clump of kusha grass, made by the gods, lights up its quarters like another fire. Its people worship Agni.'), note: COLOURS, verse: '20.13-17' },
  ghee: { title: t('The sea of ghee'), text: t('Eight lakh yojanas wide, as wide as Kusha.'), verse: '20.13, 20.18' },
  krauncha: { title: t('Krauncha'), text: t('Sixteen lakh yojanas wide. It is named for Mount Krauncha, which Guha’s weapon once broke, and which Varuna guards. Its people worship the waters.'), note: COLOURS, verse: '20.18-23' },
  milk: { title: t('The sea of milk'), text: t('Sixteen lakh yojanas wide, as wide as Krauncha.'), verse: '20.18, 20.24' },
  shaka: { title: t('Shaka'), text: t('Thirty-two lakh yojanas wide. The scent of its great shaka tree fills the whole island. Its people worship the wind.'), note: COLOURS, verse: '20.24-28' },
  whey: { title: t('The sea of whey'), text: t('Thirty-two lakh yojanas wide, as wide as Shaka. The word is dadhi-manda, the thin part of curds.'), verse: '20.24, 20.29' },
  pushkara: { title: t('Pushkara'), text: t('Sixty-four lakh yojanas wide, the last of the islands. Its great lotus of golden petals is the seat of Brahma. The mountain Manasottara parts it into two lands.'), note: COLOURS, verse: '20.29-33' },
  sweet: { title: t('The sea of sweet water'), text: t('Sixty-four lakh yojanas wide, as wide as Pushkara. It is the last of the seas.'), verse: '20.29' },
  manasottara: {
    title: t('Manasottara'),
    text: t('A single round mountain, 10 thousand yojanas high and as wide. On it stand four cities: Indra’s to the east, Yama’s to the south, Varuna’s to the west and Soma’s to the north. The wheel of the Sun runs along it.'),
    note: t('At this scale it is far thinner than a hair. It is drawn thicker.'),
    verse: '20.30, 21.7',
  },
  sun: {
    title: t('The round of the Sun'),
    text: t('The Sun’s chariot has one wheel, which is the year, with twelve spokes for the months. Its axle rests on Meru, and the wheel runs round on Manasottara, 157 and a half lakh yojanas away. The Sun goes from Indra’s city to Yama’s, Varuna’s and Soma’s. Where it stands overhead it is noon, and on the far side it is midnight.'),
    note: t('Canto 5 does not say how high the Sun is. One lakh yojanas is from the Vishnu Purana. The verses give the length of the round as 9 crore 51 lakh, a little less than a true circle of this width.'),
    verse: '21.7-19',
  },
  ladder: {
    title: t('The ladder of lights'),
    text: t('Above the Sun stand the Moon, the nakshatras, Venus, Mercury, Mars, Jupiter, Saturn and the seven sages, each in its place. Highest is Dhruva, 37 lakh yojanas above the Sun. All of them go round him, like oxen round the post of a threshing floor.'),
    note: ABOVE,
    verse: '22.8-17, 23.1-3',
  },
  moon: { title: t('The Moon'), text: t('One lakh yojanas above the rays of the Sun. It covers in a month what the Sun covers in a year. As it fills it makes the day of the gods, and as it wanes the day of the fathers.'), note: ABOVE, verse: '22.8-10' },
  stars: { title: t('The nakshatras'), text: t('Two lakh yojanas above the Moon. There are twenty-eight, counting Abhijit, fixed on the wheel of time.'), note: t('Burnouf’s edition of 1844 has three lakh here. Others have two.'), verse: '22.11' },
  venus: { title: t('Venus'), text: t('Two lakh yojanas above the nakshatras. It goes before the Sun, behind it or with it. It is nearly always kind, and brings rain.'), note: ABOVE, verse: '22.12' },
  mercury: { title: t('Mercury'), text: t('Two lakh yojanas above Venus. The son of the Moon, it mostly does good. When it leaves the Sun it warns of storms, clouds or drought.'), note: ABOVE, verse: '22.13' },
  mars: { title: t('Mars'), text: t('Two lakh yojanas above Mercury. It crosses each rashi in three fortnights, unless it turns back.'), note: ABOVE, verse: '22.14' },
  jupiter: { title: t('Jupiter'), text: t('Two lakh yojanas above Mars. It stays a year in each rashi, unless it turns back.'), note: ABOVE, verse: '22.15' },
  saturn: { title: t('Saturn'), text: t('Two lakh yojanas above Jupiter. The slow one stays thirty months in each rashi, and takes thirty years to go through them all.'), note: ABOVE, verse: '22.16' },
  sages: { title: t('The seven sages'), text: t('Eleven lakh yojanas above Saturn. They go round the place of Vishnu, wishing the worlds well.'), note: ABOVE, verse: '22.17' },
  dhruva: {
    title: t('Dhruva'),
    text: t('Thirteen lakh yojanas above the seven sages, in the highest place of Vishnu. He is the still post round which every light turns, driven by time and held up by the wind. Some see all the lights together as Shishumara, a creature of the water, with Dhruva at the tip of its tail.'),
    note: t('He is drawn above Meru, because the text has the lights go round both. The second axle of the Sun’s chariot, a quarter as long as the first, is fastened to him.'),
    verse: '21.14, 23.1-5',
  },
  gold: {
    title: t('The golden land'),
    text: t('Past the last sea the ground is gold, smooth as the face of a mirror. Whatever is set down on it is never found again, so every creature has left it. It is as wide as from Meru to Manasottara.'),
    verse: '20.35',
  },
  lokaloka: {
    title: t('Lokaloka, the edge of light'),
    text: t('The mountain between the lit worlds and the unlit. It is so high and so wide that no light, from the Sun up to Dhruva, ever gets past it. Four great elephants stand on it, and Vishnu himself, for the good of all the worlds.'),
    note: t('Verse 38 calls it a fourth part of the 50 crore of the sphere. We follow Vishvanatha’s commentary, which makes that its width and height, 12 and a half crore. Others take it as the distance from Meru. Its shape is ours.'),
    verse: '20.34-40',
  },
  above: {
    title: t('The worlds above'),
    text: t('There are fourteen worlds: seven beneath the ground, and seven from the earth up. Bhurloka is the earth. Bhuvarloka is the air as far as the Sun, and Svarloka goes from the Sun to Dhruva. High over Dhruva stand Maharloka, Janaloka, Tapoloka and, highest of all, Brahmaloka, which is also called Satyaloka.'),
    note: t('The Bhagavatam names these worlds. Their heights are from the Vishnu Purana, and are drawn to scale. How wide the upper four are is not told.'),
    art: BRAHMA,
    source: t('Srimad Bhagavatam {0}; Vishnu Purana {1}', '2.5.36-39', '2.7'),
  },
  mahar: { title: t('Maharloka'), text: t('One crore yojanas above Dhruva. Bhrigu and other sages live here for a whole day of Brahma. When that day ends and the three worlds below burn, the heat drives them up to Janaloka.'), note: HEIGHTS, source: t('Srimad Bhagavatam {0}; Vishnu Purana {1}', '3.11.30', '2.7') },
  jana: { title: t('Janaloka'), text: t('Two crore yojanas above Maharloka. Sanandana and the other pure-minded sons of Brahma live here. Through the night of Brahma, when all below is under water, its people sing to Hari asleep on Ananta.'), note: HEIGHTS, source: t('Srimad Bhagavatam {0}; Vishnu Purana {1}', '3.11.30-32', '2.7') },
  tapas: { title: t('Tapoloka'), text: t('Eight crore yojanas above Janaloka. The gods called Vairajas live here, and no fire can burn them.'), note: HEIGHTS, source: t('Srimad Bhagavatam {0}; Vishnu Purana {1}', '2.5.39', '2.7') },
  satya: { title: t('Brahmaloka, the world of Brahma'), text: t('Twelve crore yojanas above Tapoloka, and the last world below the shell. It is also called Satyaloka. There is no grief here, no age, death or fear. The only pain is pity, for those below who do not know the way.'), note: HEIGHTS, art: BRAHMA, source: t('Srimad Bhagavatam {0}; Vishnu Purana {1}', '2.2.26-27, 2.5.39', '2.7') },
  dark: { title: t('The land without light'), text: t('Beyond Lokaloka no sun has ever shone. Past it, they say, is the pure way of the masters of yoga.'), verse: '20.37, 20.42' },
  shell: {
    title: t('The egg, cut open'),
    text: t('The world is a closed egg, 50 crore yojanas across. Here it is cut open, and everything in it is to scale. The earth lies across the middle, thin as a line. Four worlds stand high above it, up to Brahma’s. The other three upper worlds and the seven lower ones lie so close to the earth that from here they are all one point. Tap a name to go there.'),
    note: t('Names, lights and paintings are drawn larger than they are, so that they can be seen. How wide the upper worlds are is not told.'),
    verse: '20.38, 20.42-44, 26.5, 26.38',
  },
  'layer-earth': { title: t('The layer of earth'), text: t('Seven layers wrap the egg, one round another, each ten times as thick as the one inside it. The first is earth, 500 crore yojanas thick. Already the whole egg, with all its worlds, is only the small round in the middle. Earth is what has smell, and it also holds the sound, touch, form and taste of the others.'), note: TENFOLD, source: t('Srimad Bhagavatam {0}', '3.11.41, 3.26.44-46, 6.16.37') },
  'layer-water': { title: t('The layer of water'), text: t('Round the earth lies water, 5 thousand crore yojanas thick. Taste belongs to it. It wets and softens, quenches thirst, keeps creatures alive and takes away heat.'), note: TENFOLD, source: t('Srimad Bhagavatam {0}', '3.26.41-43, 3.26.52, 6.16.37') },
  'layer-fire': { title: t('The layer of fire'), text: t('Round the water burns fire, 50 thousand crore yojanas thick. Form belongs to it, all that the eye sees. It gives light, cooks, dries and drives off the cold.'), note: TENFOLD, source: t('Srimad Bhagavatam {0}', '3.26.38-40, 6.16.37') },
  'layer-air': { title: t('The layer of air'), text: t('Round the fire moves air, 5 lakh crore yojanas thick. Touch belongs to it. It stirs things and brings them together, and carries scent and sound to those who sense them.'), note: TENFOLD, source: t('Srimad Bhagavatam {0}', '3.26.35-37, 6.16.37') },
  'layer-space': { title: t('The layer of space'), text: t('Round the air is space, 50 lakh crore yojanas thick. Sound belongs to it. It gives every creature room, inside and outside.'), note: TENFOLD, source: t('Srimad Bhagavatam {0}', '3.26.32-34, 6.16.37') },
  'layer-self': { title: t('The layer of the sense of self'), text: t('Round space is ahankara, the sense of “I”, 5 crore crore yojanas thick. It is of three kinds: calm, restless and dull. From it come the mind, the senses and the five elements inside.'), note: TENFOLD, source: t('Srimad Bhagavatam {0}', '3.26.23-26, 10.14.11') },
  'layer-great': { title: t('The layer of the great principle'), text: t('The last is mahat, the great principle, 50 crore crore yojanas thick, ten lakh times the first. It is the first thing to wake when creation begins. It is clear and calm, and holds the whole world within it as a seed does. Outside it is only nature, not yet formed.'), note: TENFOLD, source: t('Srimad Bhagavatam {0}', '3.26.19-21, 3.26.52, 10.14.11') },
  waters: { title: t('The water beneath'), text: t('Water lies beneath the earth, at the bottom of the egg. Between the two, on the south, are the home of the Pitris and the realm of Yama, who judges the dead.'), note: t('How deep the water is, and how far below Ananta, is not told.'), verse: '26.5-6' },
  bhur: { title: t('Bhurloka, the earth'), text: t('The earth itself: Jambudvipa with Bharata in it, and round it seas and islands by turns, as far as the golden land and Lokaloka. All of it is one round, with Meru in the middle.'), source: t('Srimad Bhagavatam {0}; Vishnu Purana {1}', '2.5.38, 5.16-20', '2.7') },
  bhuvar: { title: t('Bhuvarloka, the air'), text: t('The air between the earth and the Sun. High in it, below Rahu, live the Siddhas, the Charanas and the Vidyadharas. Lower down, as far as the wind blows and the clouds reach, Yakshas, Rakshasas and ghosts roam.'), note: t('It fills all the space up to the Sun. The disc only marks its place.'), source: t('Srimad Bhagavatam {0}; Vishnu Purana {1}', '5.24.4-6', '2.7') },
  eggs: {
    title: t('Eggs without number'),
    text: t('An egg with all its seven layers is like one atom among crores upon crores of others, drifting like specks of dust in the open sky. Drag to move among them as far as you like. There is no end to them. Two fingers, or the right button of a mouse, turn the view. Tap any egg to go in.'),
    note: t('The text tells of the inside of only one egg, so each opens the same here. The site works out new eggs as you go, so their places are ours. From here on nothing has a measure.'),
    source: t('Srimad Bhagavatam {0}', '3.11.41, 6.16.37, 10.87.41'),
  },
  vishnu: {
    title: t('Vishnu, past all the eggs'),
    text: t('He lies on the waters in the sleep of yoga, with Ananta for his bed. The eggs go in and out of the pores of his skin, like specks of dust through a window. Every Brahma lives only as long as one breath of his. From the lotus of his navel Brahma is born, and all the avatars come from him.'),
    note: t('Many teachers tell apart the Vishnu whose pores hold the eggs and the one inside each egg, from whose navel Brahma is born. The painting shows the second. The specks of light round him are ours.'),
    source: t('Srimad Bhagavatam {0}; Brahma Samhita {1}', '1.3.1-5, 10.14.11', '5.48'),
    art: t('Painting: Vishnu on Ananta, with Lakshmi and Brahma. Chamba, about 1700. Cleveland Museum of Art.'),
  },
  vaikuntha: {
    title: t('Vaikuntha, his own place'),
    text: t('No place is higher than this. Time has no power here, nor has maya, and there is no sorrow, confusion or fear. The Lord has four arms, a crown and yellow robes, and he is smiling. Lakshmi serves him, and all who live here shine like lightning among clouds. He showed it to Brahma, who had looked for him with long penance. The Bhagavatam also calls Krishna the Lord himself.'),
    note: t('The text gives this place no distance and no size, so it is not to any scale. The golden light is the painter’s.'),
    source: t('Srimad Bhagavatam {0}', '1.3.28, 2.9.8-16'),
    art: t('Painting: Vishnu and Lakshmi on Garuda. Bundi, about 1750. Cleveland Museum of Art.'),
  },
  shivaloka: {
    title: t('Shivaloka, beside Vaikuntha'),
    text: t('Kailasa, inside the egg, is Shiva’s home in this world. His highest light is out here. The gods tell him that not even Brahma, Vishnu or Indra can reach it. The three gunas are not there, and it is Brahman without division. Vishnu says that he, Brahma and Shiva are one, and that whoever sees no difference between them finds peace. So the two stand here on one level.'),
    note: t('Setting the two side by side is our reading of Vishnu’s words. The Brahma Samhita names Shiva’s place and Vishnu’s together, below Krishna’s Goloka. Schools differ on which is higher.'),
    source: t('Srimad Bhagavatam {0}; Brahma Samhita {1}', '4.7.50-54, 8.7.31', '5.43'),
    art: t('Paintings: Shiva and Devi, about 1675, and Vishnu and Lakshmi, about 1750. Cleveland Museum of Art.'),
  },
};
