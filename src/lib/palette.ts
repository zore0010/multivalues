/**
 * One palette for the whole app. Hex values match the colour preview that was approved.
 * styles.css mirrors these values as CSS variables (--pole-*, --group-*) for both themes.
 * The export uses the light values, because the image is always drawn on light paper.
 */

export type Theme = 'light' | 'dark';

/** Pole colours: one per pole. Hue family follows the axis group. */
export const POLE_HEX: Record<string, Record<Theme, string>> = {
  markets: { light: '#855e1b', dark: '#b8801e' },
  equality: { light: '#5c731f', dark: '#708e1d' },
  liberty: { light: '#216a9f', dark: '#2590dc' },
  authority: { light: '#625cd4', dark: '#7c77e3' },
  tradition: { light: '#187431', dark: '#1aa13e' },
  progress: { light: '#20776e', dark: '#1e9388' },
  national: { light: '#b74731', dark: '#d95d44' },
  global: { light: '#bc276c', dark: '#e45799' },
};

/** Group colours, used for the axis icon and the quiz progress ticks. */
export const GROUP_HEX: Record<string, Record<Theme, string>> = {
  economy: { light: '#b87735', dark: '#955d25' },
  state: { light: '#5984cf', dark: '#3167c4' },
  society: { light: '#2c9661', dark: '#1f7a4d' },
  world: { light: '#cf59b1', dark: '#b82e95' },
};

/** Each axis: its two poles (A first) and its group. */
export const AXIS_POLES: Record<string, [string, string]> = {
  economy: ['markets', 'equality'],
  governance: ['liberty', 'authority'],
  society: ['tradition', 'progress'],
  scope: ['national', 'global'],
};

export const AXIS_GROUP: Record<string, string> = {
  economy: 'economy',
  governance: 'state',
  society: 'society',
  scope: 'world',
};

/** Phosphor duotone icon names. */
export const AXIS_ICON: Record<string, string> = {
  economy: 'coins',
  governance: 'bank',
  society: 'users-three',
  scope: 'compass',
};

export const POLE_ICON: Record<string, string> = {
  markets: 'storefront',
  equality: 'scales',
  liberty: 'lock-open',
  authority: 'gavel',
  tradition: 'hourglass-medium',
  progress: 'rocket',
  national: 'flag',
  global: 'globe-hemisphere-east',
};

/** The pole id on one side of an axis. side 'a' is the first pole in AXIS_POLES. */
export function poleId(axisId: string, side: 'a' | 'b'): string {
  const [a, b] = AXIS_POLES[axisId] ?? ['', ''];
  return side === 'a' ? a : b;
}

/** CSS colour for one pole, e.g. var(--pole-markets). */
export function poleTone(axisId: string, side: 'a' | 'b'): string {
  return `var(--pole-${poleId(axisId, side)})`;
}

/** CSS colour for an axis group, e.g. var(--group-economy). */
export function groupTone(axisId: string): string {
  return `var(--group-${AXIS_GROUP[axisId] ?? 'economy'})`;
}

/** Hex colour for one pole, for the export. */
export function poleHex(axisId: string, side: 'a' | 'b', theme: Theme = 'light'): string {
  return POLE_HEX[poleId(axisId, side)]?.[theme] ?? '#14212b';
}

export function groupHex(axisId: string, theme: Theme = 'light'): string {
  return GROUP_HEX[AXIS_GROUP[axisId] ?? 'economy']?.[theme] ?? '#14212b';
}
