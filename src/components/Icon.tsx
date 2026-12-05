import storefront from '@phosphor-icons/core/assets/duotone/storefront-duotone.svg?raw';
import buildings from '@phosphor-icons/core/assets/duotone/buildings-duotone.svg?raw';
import chartLineUp from '@phosphor-icons/core/assets/duotone/chart-line-up-duotone.svg?raw';
import clipboardText from '@phosphor-icons/core/assets/duotone/clipboard-text-duotone.svg?raw';
import airplaneTilt from '@phosphor-icons/core/assets/duotone/airplane-tilt-duotone.svg?raw';
import shieldCheck from '@phosphor-icons/core/assets/duotone/shield-check-duotone.svg?raw';
import lockOpen from '@phosphor-icons/core/assets/duotone/lock-open-duotone.svg?raw';
import gavel from '@phosphor-icons/core/assets/duotone/gavel-duotone.svg?raw';
import chatsCircle from '@phosphor-icons/core/assets/duotone/chats-circle-duotone.svg?raw';
import crownSimple from '@phosphor-icons/core/assets/duotone/crown-simple-duotone.svg?raw';
import shareNetwork from '@phosphor-icons/core/assets/duotone/share-network-duotone.svg?raw';
import mapTrifold from '@phosphor-icons/core/assets/duotone/map-trifold-duotone.svg?raw';
import hourglass from '@phosphor-icons/core/assets/duotone/hourglass-medium-duotone.svg?raw';
import rocket from '@phosphor-icons/core/assets/duotone/rocket-duotone.svg?raw';
import scales from '@phosphor-icons/core/assets/duotone/scales-duotone.svg?raw';
import handsPraying from '@phosphor-icons/core/assets/duotone/hands-praying-duotone.svg?raw';
import palette from '@phosphor-icons/core/assets/duotone/palette-duotone.svg?raw';
import houseLine from '@phosphor-icons/core/assets/duotone/house-line-duotone.svg?raw';
import cpu from '@phosphor-icons/core/assets/duotone/cpu-duotone.svg?raw';
import leaf from '@phosphor-icons/core/assets/duotone/leaf-duotone.svg?raw';
import handshake from '@phosphor-icons/core/assets/duotone/handshake-duotone.svg?raw';
import shieldChevron from '@phosphor-icons/core/assets/duotone/shield-chevron-duotone.svg?raw';
import globe from '@phosphor-icons/core/assets/duotone/globe-hemisphere-east-duotone.svg?raw';
import flag from '@phosphor-icons/core/assets/duotone/flag-duotone.svg?raw';
import check from '@phosphor-icons/core/assets/duotone/check-duotone.svg?raw';
import minus from '@phosphor-icons/core/assets/duotone/minus-duotone.svg?raw';
import x from '@phosphor-icons/core/assets/duotone/x-duotone.svg?raw';
import questionMark from '@phosphor-icons/core/assets/duotone/question-mark-duotone.svg?raw';

/** Phosphor icons (MIT), duotone weight. Only the icons this app uses are bundled. */
const SOURCE: Record<string, string> = {
  storefront,
  buildings,
  'chart-line-up': chartLineUp,
  'clipboard-text': clipboardText,
  'airplane-tilt': airplaneTilt,
  'shield-check': shieldCheck,
  'lock-open': lockOpen,
  gavel,
  'chats-circle': chatsCircle,
  'crown-simple': crownSimple,
  'share-network': shareNetwork,
  'map-trifold': mapTrifold,
  'hourglass-medium': hourglass,
  rocket,
  scales,
  'hands-praying': handsPraying,
  palette,
  'house-line': houseLine,
  cpu,
  leaf,
  handshake,
  'shield-chevron': shieldChevron,
  'globe-hemisphere-east': globe,
  flag,
  check,
  minus,
  x,
  'question-mark': questionMark,
};

/** The drawing inside the <svg> wrapper: path data with opacity, ready to inline. */
export function iconInner(name: string): string {
  const svg = SOURCE[name];
  if (!svg) return '';
  return svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
}

interface IconProps {
  name: string;
  size?: number;
  className?: string;
}

/** Icon coloured by the surrounding CSS colour (currentColor). */
export function Icon({ name, size = 24, className }: IconProps) {
  return (
    <svg
      className={className ? `icon ${className}` : 'icon'}
      width={size}
      height={size}
      viewBox="0 0 256 256"
      fill="currentColor"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: iconInner(name) }}
    />
  );
}
