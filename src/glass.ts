/**
 * Shared "liquid glass" tokens for the translucent theme, tuned per
 * light/dark. Single source of truth so every surface (tabs, cards, sheets,
 * header chrome, calendar) reads as one material.
 *
 * Note: this is layered translucency, not a native backdrop blur — a real
 * BlurView over the full-screen video OOM-crashes on Android.
 */
export type GlassTokens = {
  /** Translucent fill for always-on chrome: buttons, chips, tabs, cards. */
  panel: string;
  /** Brighter fill for the selected/active element on a panel. */
  chip: string;
  /** More opaque frosted fill for modals/sheets, where text must stay legible. */
  sheet: string;
  /** Hairline highlight border — the lit edge of the glass. */
  edge: string;
  /** Top highlight overlay that sells the glass surface. */
  sheen: string;
  /** Modal backdrop dim (lighter than a solid scrim so the scene shows through). */
  scrim: string;
};

const light: GlassTokens = {
  panel: 'rgba(255,255,255,0.22)',
  chip: 'rgba(255,255,255,0.60)',
  sheet: 'rgba(255,255,255,0.72)',
  edge: 'rgba(255,255,255,0.55)',
  sheen: 'rgba(255,255,255,0.30)',
  scrim: 'rgba(10,12,20,0.45)',
};

const dark: GlassTokens = {
  panel: 'rgba(22,26,33,0.34)',
  chip: 'rgba(255,255,255,0.18)',
  sheet: 'rgba(22,26,33,0.72)',
  edge: 'rgba(255,255,255,0.16)',
  sheen: 'rgba(255,255,255,0.06)',
  scrim: 'rgba(0,0,0,0.55)',
};

export function glass(isDark: boolean): GlassTokens {
  return isDark ? dark : light;
}
