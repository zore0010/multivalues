export interface AxisVisual {
  icon: LucideIcon;
  /** CSS variable for the UI. Values are defined in styles.css for both themes. */
  token: string;
  /** Hex used by the exported image and PDF, which always use the light palette. */
  hex: string;
}

import { BookOpen, Globe, Scale, Shield, type LucideIcon } from 'lucide-react';

export const AXIS_VISUAL: Record<string, AxisVisual> = {
  economy: { icon: Scale, token: 'var(--axis-economy)', hex: '#a86a14' },
  governance: { icon: Shield, token: 'var(--axis-governance)', hex: '#3b6ea5' },
  society: { icon: BookOpen, token: 'var(--axis-society)', hex: '#4f8a57' },
  scope: { icon: Globe, token: 'var(--axis-scope)', hex: '#8a4f9e' },
};

export function visualFor(id: string): AxisVisual {
  return AXIS_VISUAL[id] ?? { icon: Scale, token: 'var(--ink)', hex: '#1a2433' };
}
