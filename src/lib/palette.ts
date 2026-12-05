/**
 * One palette for the whole app. Hex values match the colour preview that was approved
 * (multivalues-colour-preview). styles.css mirrors these values as CSS variables
 * (--pole-*, --group-*) for both themes. The export uses the light values, because the
 * image is always drawn on light paper.
 */

export type Theme = 'light' | 'dark';

/** Pole colours: one per pole, twelve axes times two. Hue family follows the axis group. */
export const POLE_HEX: Record<string, Record<Theme, string>> = {
  private: { light: '#9f4f21', dark: '#dc6825' },
  public: { light: '#6f6f1d', dark: '#89891c' },
  'free-market': { light: '#855e1b', dark: '#b8801e' },
  planning: { light: '#5c731f', dark: '#708e1d' },
  'open-trade': { light: '#706717', dark: '#998c19' },
  protected: { light: '#487720', dark: '#55931e' },

  liberty: { light: '#216a9f', dark: '#2590dc' },
  authority: { light: '#625cd4', dark: '#7c77e3' },
  'open-contest': { light: '#2b5ed4', dark: '#5f87e5' },
  'strong-leadership': { light: '#7c52d1', dark: '#956fe2' },
  devolved: { light: '#5454dc', dark: '#7f7fea' },
  unified: { light: '#9940cc', dark: '#b060de' },

  tradition: { light: '#187431', dark: '#1aa13e' },
  progress: { light: '#20776e', dark: '#1e9388' },
  secular: { light: '#187446', dark: '#1a9e5c' },
  'faith-led': { light: '#237683', dark: '#2191a3' },
  plurality: { light: '#17725a', dark: '#1a9e7b' },
  'shared-identity': { light: '#29719b', dark: '#288bc4' },
  technology: { light: '#17726f', dark: '#199994' },
  nature: { light: '#336bbf', dark: '#4983da' },

  negotiation: { light: '#ae24ae', dark: '#e042e0' },
  'armed-strength': { light: '#c13367', dark: '#dc5385' },
  'global-cooperation': { light: '#bc276c', dark: '#e45799' },
  'national-independence': { light: '#b74731', dark: '#d95d44' },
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
  ownership: ['private', 'public'],
  direction: ['free-market', 'planning'],
  trade: ['open-trade', 'protected'],
  order: ['liberty', 'authority'],
  mandate: ['open-contest', 'strong-leadership'],
  territory: ['devolved', 'unified'],
  customs: ['tradition', 'progress'],
  faith: ['secular', 'faith-led'],
  belonging: ['plurality', 'shared-identity'],
  innovation: ['technology', 'nature'],
  force: ['negotiation', 'armed-strength'],
  sovereignty: ['global-cooperation', 'national-independence'],
};

export const AXIS_GROUP: Record<string, string> = {
  ownership: 'economy',
  direction: 'economy',
  trade: 'economy',
  order: 'state',
  mandate: 'state',
  territory: 'state',
  customs: 'society',
  faith: 'society',
  belonging: 'society',
  innovation: 'society',
  force: 'world',
  sovereignty: 'world',
};

/** Phosphor duotone icon names. The axis icon is the pole-A icon, drawn in the group colour. */
export const AXIS_ICON: Record<string, string> = {
  ownership: 'storefront',
  direction: 'chart-line-up',
  trade: 'airplane-tilt',
  order: 'lock-open',
  mandate: 'chats-circle',
  territory: 'share-network',
  customs: 'hourglass-medium',
  faith: 'scales',
  belonging: 'palette',
  innovation: 'cpu',
  force: 'handshake',
  sovereignty: 'globe-hemisphere-east',
};

export const POLE_ICON: Record<string, string> = {
  private: 'storefront',
  public: 'buildings',
  'free-market': 'chart-line-up',
  planning: 'clipboard-text',
  'open-trade': 'airplane-tilt',
  protected: 'shield-check',
  liberty: 'lock-open',
  authority: 'gavel',
  'open-contest': 'chats-circle',
  'strong-leadership': 'crown-simple',
  devolved: 'share-network',
  unified: 'map-trifold',
  tradition: 'hourglass-medium',
  progress: 'rocket',
  secular: 'scales',
  'faith-led': 'hands-praying',
  plurality: 'palette',
  'shared-identity': 'house-line',
  technology: 'cpu',
  nature: 'leaf',
  negotiation: 'handshake',
  'armed-strength': 'shield-chevron',
  'global-cooperation': 'globe-hemisphere-east',
  'national-independence': 'flag',
};

/** Display label for a pole, independent of which axis it belongs to. */
export const POLE_LABEL: Record<string, string> = {
  private: 'Private',
  public: 'Public',
  'free-market': 'Free market',
  planning: 'Planning',
  'open-trade': 'Open',
  protected: 'Protected',
  liberty: 'Liberty',
  authority: 'Authority',
  'open-contest': 'Open contest',
  'strong-leadership': 'Strong leadership',
  devolved: 'Devolved',
  unified: 'Unified',
  tradition: 'Tradition',
  progress: 'Progress',
  secular: 'Secular',
  'faith-led': 'Faith-led',
  plurality: 'Plurality',
  'shared-identity': 'Shared identity',
  technology: 'Technology',
  nature: 'Nature',
  negotiation: 'Negotiation',
  'armed-strength': 'Armed strength',
  'global-cooperation': 'Global cooperation',
  'national-independence': 'National independence',
};

/** Which axis a pole belongs to. */
export const POLE_AXIS: Record<string, string> = Object.fromEntries(
  Object.entries(AXIS_POLES).flatMap(([axis, poles]) => poles.map((pole) => [pole, axis])),
);

/** Every pole id, in axis order. */
export const ALL_POLES: string[] = Object.values(AXIS_POLES).flat();

/** The pole id on one side of an axis. side 'a' is the first pole in AXIS_POLES. */
export function poleId(axisId: string, side: 'a' | 'b'): string {
  const [a, b] = AXIS_POLES[axisId] ?? ['', ''];
  return side === 'a' ? a : b;
}

/** CSS colour for one pole, e.g. var(--pole-private). */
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
