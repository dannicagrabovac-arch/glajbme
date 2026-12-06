import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useDerivedValue, withTiming } from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { Fonts, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = TextInputProps & {
  label?: string;
  /** fiksni prefiks, npr. "+381" */
  prefix?: string;
  /** ikona sa leve strane */
  icon?: React.ComponentProps<typeof Ionicons>['name'];
};

export function Input({ label, prefix, icon, style, ...rest }: Props) {
  const theme = useTheme();
  const [fokus, setFokus] = useState(false);
  const [vidljiva, setVidljiva] = useState(false);
  const lozinka = !!rest.secureTextEntry;
  const napredak = useDerivedValue(() => withTiming(fokus ? 1 : 0, { duration: 180 }), [fokus]);
  const okvir = useAnimatedStyle(() => ({
    borderColor: interpolateColor(napredak.value, [0, 1], [theme.inputBorder, theme.tint]),
    transform: [{ scale: 1 + napredak.value * 0.008 }],
  }));

  return (
    <View style={styles.wrap}>
      {label ? <AppText variant="smallBold">{label}</AppText> : null}
      <Animated.View style={[styles.field, { backgroundColor: theme.input }, okvir]}>
        {icon ? (
          <Ionicons name={icon} size={20} color={fokus ? theme.tint : theme.placeholder} style={styles.ikona} />
        ) : null}
        {prefix ? (
          <AppText variant="body" color="textMuted" style={styles.prefix}>
            {prefix}
          </AppText>
        ) : null}
        <TextInput
          {...rest}
          secureTextEntry={lozinka && !vidljiva}
          onFocus={(e) => {
            setFokus(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFokus(false);
            rest.onBlur?.(e);
          }}
          placeholderTextColor={theme.placeholder}
          selectionColor={theme.tint}
          style={[styles.input, { color: theme.text }, style]}
        />
        {lozinka ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={vidljiva ? 'Sakrij šifru' : 'Prikaži šifru'}
            hitSlop={10}
            onPress={() => setVidljiva((v) => !v)}>
            <Ionicons name={vidljiva ? 'eye-off-outline' : 'eye-outline'} size={20} color={theme.placeholder} />
          </Pressable>
        ) : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  field: {
    minHeight: 54,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  ikona: { marginRight: 10 },
  prefix: { marginRight: 12 },
  input: { flex: 1, fontFamily: Fonts.regular, fontSize: 16, paddingVertical: 12 },
});
