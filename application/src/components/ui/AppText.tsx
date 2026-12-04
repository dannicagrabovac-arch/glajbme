import { Text, type TextProps, type TextStyle } from 'react-native';

import { Fonts, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const variants = {
  display: { fontFamily: Fonts.black, fontSize: 34, lineHeight: 40, letterSpacing: -0.4 },
  title: { fontFamily: Fonts.black, fontSize: 24, lineHeight: 30, letterSpacing: -0.2 },
  heading: { fontFamily: Fonts.bold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: Fonts.regular, fontSize: 15, lineHeight: 21 },
  bodyBold: { fontFamily: Fonts.bold, fontSize: 15, lineHeight: 21 },
  small: { fontFamily: Fonts.regular, fontSize: 13, lineHeight: 18 },
  smallBold: { fontFamily: Fonts.bold, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: Fonts.bold, fontSize: 11, lineHeight: 14, letterSpacing: 0.8, textTransform: 'uppercase' },
  button: { fontFamily: Fonts.bold, fontSize: 16, lineHeight: 22 },
} satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof variants;

type Props = TextProps & {
  variant?: TextVariant;
  color?: ThemeColor;
};

export function AppText({ variant = 'body', color = 'text', style, ...rest }: Props) {
  const theme = useTheme();
  return <Text {...rest} style={[variants[variant], { color: theme[color] as string }, style]} />;
}
