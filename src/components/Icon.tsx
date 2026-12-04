import coins from '@phosphor-icons/core/assets/duotone/coins-duotone.svg?raw';
import bank from '@phosphor-icons/core/assets/duotone/bank-duotone.svg?raw';
import usersThree from '@phosphor-icons/core/assets/duotone/users-three-duotone.svg?raw';
import compass from '@phosphor-icons/core/assets/duotone/compass-duotone.svg?raw';
import storefront from '@phosphor-icons/core/assets/duotone/storefront-duotone.svg?raw';
import scales from '@phosphor-icons/core/assets/duotone/scales-duotone.svg?raw';
import lockOpen from '@phosphor-icons/core/assets/duotone/lock-open-duotone.svg?raw';
import gavel from '@phosphor-icons/core/assets/duotone/gavel-duotone.svg?raw';
import hourglass from '@phosphor-icons/core/assets/duotone/hourglass-medium-duotone.svg?raw';
import rocket from '@phosphor-icons/core/assets/duotone/rocket-duotone.svg?raw';
import flag from '@phosphor-icons/core/assets/duotone/flag-duotone.svg?raw';
import globe from '@phosphor-icons/core/assets/duotone/globe-hemisphere-east-duotone.svg?raw';

/** Phosphor icons (MIT), duotone weight. Only the icons this app uses are bundled. */
const SOURCE: Record<string, string> = {
  coins,
  bank,
  'users-three': usersThree,
  compass,
  storefront,
  scales,
  'lock-open': lockOpen,
  gavel,
  'hourglass-medium': hourglass,
  rocket,
  flag,
  'globe-hemisphere-east': globe,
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
