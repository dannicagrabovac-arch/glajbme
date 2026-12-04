/**
 * Boje iz Figme ("Ideje" frejm): plava #11a0db, zelena #6fc055, tamna #011627,
 * tamno plava #21405f, svetla #fdfffc, sive #c7c7c7 / #a0a0a0, roze-crvena #ef476f.
 */

export const Brand = {
  blue: '#11a0db',
  green: '#6fc055',
  ink: '#011627',
  navy: '#21405f',
  paper: '#fdfffc',
  grayLight: '#c7c7c7',
  gray: '#a0a0a0',
  red: '#ef476f',
} as const;

export const Colors = {
  light: {
    background: Brand.paper,
    text: Brand.ink,
    textMuted: '#5a6b7b',
    card: '#ffffff',
    cardBorder: '#dde6ee',
    soft: '#e9f1f8',
    input: '#ffffff',
    inputBorder: Brand.grayLight,
    placeholder: Brand.gray,
    primary: Brand.ink,
    onPrimary: '#ffffff',
    tint: Brand.blue,
    accent: '#0b6a96',
    success: Brand.green,
    successSoft: '#e1f3dc',
    onSuccessSoft: '#2f6b1f',
    danger: Brand.red,
    dangerSoft: '#fde0e7',
    onDangerSoft: '#8f1535',
    panel: Brand.ink,
    onPanel: '#ffffff',
    onPanelMuted: '#9fb3c4',
    route: '#0f8cc0',
    routeDone: Brand.navy,
  },
  dark: {
    background: Brand.ink,
    text: '#f1f7fb',
    textMuted: '#9fb3c4',
    card: '#0a2338',
    cardBorder: '#1c3a55',
    soft: '#12304b',
    input: Brand.navy,
    inputBorder: Brand.navy,
    placeholder: '#9fb3c4',
    primary: '#f1f7fb',
    onPrimary: Brand.ink,
    tint: Brand.blue,
    accent: '#6cc6ec',
    success: Brand.green,
    successSoft: '#17361f',
    onSuccessSoft: '#a6dd96',
    danger: Brand.red,
    dangerSoft: '#4a1626',
    onDangerSoft: '#ffb3c4',
    panel: '#04233a',
    onPanel: '#ffffff',
    onPanelMuted: '#9fb3c4',
    route: '#2cb4ea',
    routeDone: '#5d86ad',
  },
} as const;

export type ThemeColors = { [K in keyof typeof Colors.light]: string };
export type ThemeColor = keyof ThemeColors;

export const Fonts = {
  regular: 'Lato_400Regular',
  bold: 'Lato_700Bold',
  black: 'Lato_900Black',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const Radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
} as const;

/** Najveca sirina sadrzaja, da se na tabletima forme ne razvlace preko celog ekrana. */
export const MaxContentWidth = 520;
