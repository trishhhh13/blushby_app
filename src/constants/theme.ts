/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#1F1633',
    background: '#FDF7FF',
    backgroundElement: '#F5ECFF',
    backgroundSelected: '#FFEEF7',
    textSecondary: '#685B82',
    accent: '#8B5CF6',
    accentSoft: '#F3E8FF',
    pinkAccent: '#EC4899',
    border: '#E4DAF5',
    card: '#FFFFFF',
    like: '#EC4899',
  },
  dark: {
    text: '#FFF8FC',
    background: '#130B29',
    backgroundElement: '#1E1142',
    backgroundSelected: '#2F124D',
    textSecondary: '#C4B5FD',
    accent: '#A78BFA',
    accentSoft: '#2E1A5E',
    pinkAccent: '#F472B6',
    border: '#3B2667',
    card: '#1A1038',
    like: '#F472B6',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
