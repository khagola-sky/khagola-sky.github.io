/**
 * One day for each weekday from the daily panjika at machinnamasta.in, for
 * Kolkata, headed "Surya Siddhanta". Read on 2026-12-25. Its page dated 24
 * December 2026 repeats Wednesday the 23rd, so Thursday is taken from the 17th.
 * Monday's page is a year older. Times are as printed, in IST.
 */
const at = (date: string) => (time: string, days = 0) => Date.parse(`${date}T${time}+05:30`) + days * 86_400_000;

export interface PublishedDay {
  readonly weekday: number;
  readonly sunrise: number;
  /** The printed sunset, or the end of the last part of the day. */
  readonly sunset: number;
  readonly nextSunrise: number;
  readonly starts: Readonly<Record<'barbela' | 'kalbela' | 'kulikbela' | 'kalratri' | 'kulikratri', readonly number[]>>;
}

function day(
  date: string, weekday: number, sunrise: string, sunset: string, nextSunrise: string,
  barbela: string, kalbela: string[], kulikbela: string, kalratri: (readonly [string, number])[], kulikratri: readonly [string, number],
): PublishedDay {
  const t = at(date);
  return {
    weekday, sunrise: t(sunrise), sunset: t(sunset), nextSunrise: t(nextSunrise, 1),
    starts: {
      barbela: [t(barbela)], kalbela: kalbela.map((k) => t(k)), kulikbela: [t(kulikbela)],
      kalratri: kalratri.map(([k, d]) => t(k, d)), kulikratri: [t(...kulikratri)],
    },
  };
}

export const PUBLISHED_DAYS: readonly PublishedDay[] = [
  day('2026-12-20', 0, '06:15:22', '16:52:30', '06:15:52', '10:14:18', ['11:33:56'], '15:27:33', [['01:14:36', 1]], ['03:35:12', 1]),
  day('2025-12-08', 1, '06:07:08', '16:49:30', '06:07:47', '14:08:54', ['07:27:25'], '13:58:12', [['21:48:36', 0]], ['01:41:15', 1]),
  day('2026-12-22', 2, '06:16:23', '16:53:28', '06:16:52', '07:36:01', ['12:54:34'], '12:38:38', [['18:33:53', 0]], ['00:01:57', 1]),
  day('2026-12-16', 3, '06:13:10', '16:50:45', '06:13:44', '11:31:57', ['08:52:34'], '11:10:42', [['02:52:59', 1]], ['22:11:57', 0]),
  day('2026-12-17', 4, '06:13:44', '16:51:09', '06:14:17', '15:31:28', ['14:11:48'], '09:46:12', [['23:32:43', 0]], ['20:25:19', 0]),
  day('2026-12-25', 5, '06:17:47', '16:55:03', '06:18:13', '08:57:06', ['10:16:46'], '08:25:14', [['20:15:50', 0]], ['18:42:08', 0]),
  day('2026-12-26', 6, '06:18:13', '16:55:37', '06:18:38', '12:56:35', ['06:18:13', '15:35:56'], '07:00:43', [['16:55:37', 0], ['04:38:15', 1]], ['16:55:37', 0]),
];

/** When each yoga and karana named ends, as printed. */
export const PUBLISHED_LIMBS: readonly (readonly [kind: 'yoga' | 'karana', name: string, end: number])[] = [
  ['yoga', 'Vajra', at('2026-12-16')('10:27:29')],
  ['yoga', 'Siddhi', at('2026-12-17')('09:39:52')],
  ['yoga', 'Shiva', at('2026-12-21')('02:36:44')],
  ['yoga', 'Sadhya', at('2026-12-22')('21:13:14')],
  ['yoga', 'Brahma', at('2026-12-25')('11:59:08')],
  ['yoga', 'Indra', at('2026-12-26')('08:50:28')],
  ['yoga', 'Vaidhriti', at('2026-12-27')('05:45:55')],
  ['karana', 'Vanija', at('2026-12-16')('17:10:25')],
  ['karana', 'Vishti', at('2026-12-17')('05:25:12')],
  ['karana', 'Bava', at('2026-12-17')('17:32:04')],
  ['karana', 'Balava', at('2026-12-18')('05:31:02')],
  ['karana', 'Taitila', at('2026-12-25')('16:24:53')],
  ['karana', 'Gara', at('2026-12-26')('03:14:29')],
  ['karana', 'Vanija', at('2026-12-26')('14:05:03')],
];
