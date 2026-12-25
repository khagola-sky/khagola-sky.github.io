/**
 * What Srimad-Bhagavatam, Canto 5, tells of each part of its world, retold in
 * plain words from the Sanskrit. Nothing here is a quotation. Where the text is
 * silent, or is read in more than one way, `note` says so. See docs/SOURCES.md.
 */
import { t } from '../ui/text.ts';
import type { LightId, LOWER, Ring } from './measures.ts';

export type CardId =
  | Ring['id'] | Exclude<LightId, 'sun'> | (typeof LOWER)[number]
  | 'bharata' | 'lands' | 'meru' | 'under' | 'doubling' | 'islands' | 'sun' | 'ladder' | 'gold' | 'lokaloka' | 'shell' | 'manasottara' | 'ananta' | 'dark';

export interface Card {
  readonly title: string;
  readonly text: string;
  readonly note?: string;
  /** Chapter and verse in Canto 5. */
  readonly verse: string;
}

const COLOURS = t('The colours of the lands are ours. The text does not give them.');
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
  dark: { title: t('The land without light'), text: t('Beyond Lokaloka no sun has ever shone. Past it, they say, is the pure way of the masters of yoga.'), verse: '20.37, 20.42' },
  shell: {
    title: t('The egg of the world'),
    text: t('The whole of it lies inside an egg, 50 crore yojanas across. All the islands, the seas and the Sun’s road are the small bright eye in the middle, ringed by Lokaloka and the dark.'),
    note: t('One crore is 100 lakh. The round shape follows from the verse, which puts the shell 25 crore yojanas from the Sun, in the middle.'),
    verse: '20.38, 20.42-44',
  },
};
