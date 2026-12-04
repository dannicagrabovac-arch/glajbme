import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Fonts, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = TextInputProps & {
  label?: string;
  /** fiksni prefiks, npr. "+381" */
  prefix?: string;
};

export function Input({ label, prefix, style, ...rest }: Props) {
  const theme = useTheme();
  const [fokus, setFokus] = useState(false);

  return (
    <View style={styles.wrap}>
      {label ? <AppText variant="smallBold">{label}</AppText> : null}
      <View
        style={[
          styles.field,
          {
            backgroundColor: theme.input,
            borderColor: fokus ? theme.tint : theme.inputBorder,
          },
        ]}>
        {prefix ? (
          <AppText variant="body" color="textMuted" style={styles.prefix}>
            {prefix}
          </AppText>
        ) : null}
        <TextInput
          {...rest}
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
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  field: {
    minHeight: 50,
    borderRadius: Radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  prefix: { marginRight: 12 },
  input: { flex: 1, fontFamily: Fonts.regular, fontSize: 16, paddingVertical: 12 },
});
