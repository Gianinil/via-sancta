import { useSyncExternalStore } from 'react';

export const lightColors = {
  canvas: '#EFE6D8',
  surface: '#FFFDF6',
  surfaceWarm: '#F7E6C9',
  line: '#D8C2A2',
  lineStrong: '#B98537',
  navy: '#08233D',
  navySoft: '#164B78',
  terracotta: '#A9412E',
  terracottaDark: '#5D1E18',
  gold: '#C9922D',
  goldSoft: '#F2D38B',
  ink: '#17202A',
  text: '#2E3842',
  muted: '#6F6258',
  cream: '#FFF4DC',
  white: '#FFFFFF',
  success: '#4F7448',
  emerald: '#0E4B42',
  wine: '#7C2527',
  lapis: '#15517D',
  plum: '#5B315D',
  selectedTint: '#F8E8DC',
  selectedTintBorder: '#D9B979',
  badgeText: '#08233D',
};

// Same roles as lightColors, tuned for a dark canvas: surfaces invert
// (canvas/surface/line/text all flip lightness), while the saturated "tone"
// colors used as hero-card backgrounds (navy/wine/emerald/lapis/plum) are
// lifted a little so they still read as raised cards against a near-black
// canvas instead of blending into it. Colors used as light text sitting on
// those tone cards (cream, goldSoft, white) stay put — the cards they sit on
// don't invert, so the text over them shouldn't either.
export const darkColors = {
  canvas: '#15120E',
  surface: '#201A15',
  surfaceWarm: '#2B2015',
  line: '#3C3226',
  lineStrong: '#8F6B2E',
  navy: '#15436A',
  navySoft: '#2872A8',
  terracotta: '#D96A4E',
  terracottaDark: '#8C3524',
  gold: '#D9A94A',
  goldSoft: '#F2D38B',
  ink: '#F1EAE0',
  text: '#D6CDBF',
  muted: '#9A8F80',
  cream: '#FFF4DC',
  white: '#FFFFFF',
  success: '#6FA062',
  emerald: '#1B5D52',
  wine: '#8F3B3A',
  lapis: '#256F97',
  plum: '#6F4470',
  selectedTint: '#3A2A1F',
  selectedTintBorder: '#8F6B2E',
  // Fixed, not inverted: sits on the AuthorityBadge, whose goldSoft
  // background also stays light in dark mode — the badge doesn't invert,
  // so its text shouldn't either.
  badgeText: '#08233D',
};

// Mutable "live" palette. Components import `colors` once and read its
// properties at render time — `applyColorScheme` mutates this same object in
// place (rather than replacing it) so every existing `colors.x` reference
// across the app picks up the new values without prop-drilling a theme.
export const colors = { ...lightColors };

let currentScheme: 'light' | 'dark' = 'light';

export function getColorScheme(): 'light' | 'dark' {
  return currentScheme;
}

// Returns true if the scheme actually changed (so callers know whether they
// need to rebuild their StyleSheets).
export function applyColorScheme(scheme: 'light' | 'dark'): boolean {
  if (scheme === currentScheme) {
    return false;
  }

  currentScheme = scheme;
  Object.assign(colors, scheme === 'dark' ? darkColors : lightColors);
  return true;
}

// --- Theme preference store -------------------------------------------
// `null` means "follow the OS setting". A manual choice overrides it until
// the user taps the toggle again. Exposed as a tiny external store (rather
// than React state in App.tsx) so the toggle button can live inside
// PageHeader — rendered separately in every screen file — without prop
// drilling through five screens.
export type ThemePreference = 'light' | 'dark' | null;

let themePreference: ThemePreference = null;
let systemScheme: 'light' | 'dark' = 'light';
let listeners: Array<() => void> = [];

function notifyThemeListeners(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeThemeChange(listener: () => void): () => void {
  listeners.push(listener);
  return () => {
    listeners = listeners.filter((entry) => entry !== listener);
  };
}

export function setSystemScheme(scheme: 'light' | 'dark'): void {
  if (scheme === systemScheme) {
    return;
  }
  systemScheme = scheme;
  notifyThemeListeners();
}

export function setThemePreference(preference: ThemePreference): void {
  themePreference = preference;
  notifyThemeListeners();
}

export function getThemePreference(): ThemePreference {
  return themePreference;
}

export function getEffectiveScheme(): 'light' | 'dark' {
  return themePreference ?? systemScheme;
}

export function useEffectiveScheme(): 'light' | 'dark' {
  return useSyncExternalStore(subscribeThemeChange, getEffectiveScheme, getEffectiveScheme);
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  xs: 4,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 18,
  pill: 999,
  button: 14,
};

export const fonts = {
  display: 'CormorantGaramond_700Bold',
  displaySemi: 'CormorantGaramond_600SemiBold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodyBold: 'Inter_700Bold',
};

export const shadow = {
  soft: {
    shadowColor: '#412417',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  card: {
    shadowColor: '#412417',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
};
