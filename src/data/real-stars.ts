/**
 * The real stars that the Surya Siddhanta's are taken to be, as Burgess
 * identifies them: see "Stars" in docs/SOURCES.md. Places are of J2000, from
 * Wikidata (CC0), rounded to a thousandth of a degree.
 */
type Row = readonly [of: string, name: string, rightAscension: number, declination: number];

/** In the order of TEXT_STARS, and after them the pole star. */
export const REAL_STARS: readonly Row[] = [
  ['Ashvini', 'β Arietis', 28.660, 20.808],
  ['Bharani', '35 Arietis', 40.863, 27.707],
  ['Krittika', 'Alcyone, η Tauri', 56.871, 24.105],
  ['Rohini', 'Aldebaran, α Tauri', 68.980, 16.509],
  ['Mrigashira', 'λ Orionis', 83.784, 9.934],
  ['Ardra', 'Betelgeuse, α Orionis', 88.793, 7.407],
  ['Punarvasu', 'Pollux, β Geminorum', 116.329, 28.026],
  ['Pushya', 'δ Cancri', 131.171, 18.154],
  ['Ashlesha', 'ε Hydrae', 131.694, 6.419],
  ['Magha', 'Regulus, α Leonis', 152.093, 11.967],
  ['Purva Phalguni', 'δ Leonis', 168.528, 20.523],
  ['Uttara Phalguni', 'Denebola, β Leonis', 177.265, 14.572],
  ['Hasta', 'δ Corvi', 187.466, -16.515],
  ['Chitra', 'Spica, α Virginis', 201.298, -11.161],
  ['Svati', 'Arcturus, α Bootis', 213.915, 19.182],
  ['Vishakha', 'ι Librae', 228.055, -19.792],
  ['Anuradha', 'δ Scorpii', 240.083, -22.622],
  ['Jyeshtha', 'Antares, α Scorpii', 247.352, -26.432],
  ['Mula', 'λ Scorpii', 263.402, -37.104],
  ['Purva Ashadha', 'δ Sagittarii', 275.249, -29.828],
  ['Uttara Ashadha', 'σ Sagittarii', 283.816, -26.297],
  ['Abhijit', 'Vega, α Lyrae', 279.235, 38.784],
  ['Shravana', 'Altair, α Aquilae', 297.696, 8.868],
  ['Dhanishta', 'β Delphini', 309.387, 14.595],
  ['Shatabhisha', 'λ Aquarii', 343.154, -7.580],
  ['Purva Bhadrapada', 'α Pegasi', 346.190, 15.205],
  ['Uttara Bhadrapada', 'Alpheratz, α Andromedae', 2.097, 29.090],
  ['Revati', 'ζ Piscium', 18.433, 7.575],
  ['Agastya', 'Canopus, α Carinae', 95.988, -52.696],
  ['Mrigavyadha', 'Sirius, α Canis Majoris', 101.287, -16.716],
  ['Agni', 'β Tauri', 81.573, 28.607],
  ['Brahmahridaya', 'Capella, α Aurigae', 79.172, 45.998],
  ['Prajapati', 'δ Aurigae', 89.882, 54.285],
  ['Apamvatsa', 'θ Virginis', 197.487, -5.539],
  ['Apas', 'δ Virginis', 193.901, 3.397],
  ['Dhruva', 'Polaris, α Ursae Minoris', 37.955, 89.264],
];
