import { REGIONS, ROWS, ZONES } from './towns.ts';

export interface Town {
  readonly name: string;
  /** Empty where GeoNames has none. */
  readonly bengali: string;
  /** ISO code of the country. */
  readonly country: string;
  /** The state or division, for India and Bangladesh. */
  readonly state: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly zone: string;
}

export const zones: readonly string[] = ZONES.split('|');
const regions = REGIONS.split('|');

/** Names as they stand on older papers. */
const OLD: Readonly<Record<string, string>> = {
  calcutta: 'kolkata', bombay: 'mumbai', madras: 'chennai', bangalore: 'bengaluru', poona: 'pune', baroda: 'vadodara', dacca: 'dhaka',
  gauhati: 'guwahati', benares: 'varanasi', banaras: 'varanasi', allahabad: 'prayagraj', cawnpore: 'kanpur', trivandrum: 'thiruvananthapuram',
  cochin: 'kochi', mysore: 'mysuru', pondicherry: 'puducherry', simla: 'shimla', chittagong: 'chattogram',
  burdwan: 'barddhaman', darjeeling: 'darjiling', 'cooch behar': 'koch bihar', hooghly: 'hugli', midnapore: 'medinipur',
};

const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z\u0980-\u09ff]+/g, ' ').trim();

const rows = ROWS.split('\n').map((row) => {
  const cells = row.split('|');
  return { cells, name: plain(cells[0] ?? ''), bengali: plain(cells[1] ?? '') };
});

function town(cells: readonly string[]): Town {
  const [name = '', bengali = '', region, latitude, longitude, zone] = cells;
  const [country = '', state = ''] = (regions[Number(region)] ?? '').split('/');
  return { name, bengali, country, state, latitude: Number(latitude) / 100, longitude: Number(longitude) / 100, zone: zones[Number(zone)] ?? 'UTC' };
}

/** Towns that fit what was typed: those that begin with it first, larger ones first. */
export function findTowns(typed: string, most = 8): Town[] {
  const wanted = plain(typed);
  if (wanted.length < 2) return [];
  const old = OLD[wanted];
  const [first, later]: [string[][], string[][]] = [[], []];
  for (const { cells, name, bengali } of rows) {
    if (name.startsWith(wanted) || bengali.startsWith(wanted) || (old !== undefined && name === old)) first.push(cells);
    else if (name.includes(` ${wanted}`)) later.push(cells);
    if (first.length >= most) break;
  }
  return [...first, ...later].slice(0, most).map(town);
}
