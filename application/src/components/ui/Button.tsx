import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Brand, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  title: string;
  onPress?: () => void;
  variant?: 'gradient' | 'primary' | 'soft' | 'danger' | 'dangerSoft';
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function Button({ title, onPress, variant = 'primary', loading, disabled, icon, style }: Props) {
  const theme = useTheme();
  const nema = disabled || loading;

  const bg = {
    gradient: undefined,
    primary: theme.primary,
    soft: theme.soft,
    danger: theme.danger,
    dangerSoft: theme.dangerSoft,
  }[variant];
  const fg = {
    gradient: '#ffffff',
    primary: theme.onPrimary,
    soft: theme.text,
    danger: '#ffffff',
    dangerSoft: theme.onDangerSoft,
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!nema }}
      onPress={onPress}
      disabled={nema}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: bg, opacity: nema ? 0.6 : pressed ? 0.85 : 1 },
        style,
      ]}>
      {variant === 'gradient' && (
        <LinearGradient
          colors={[Brand.blue, Brand.green]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      )}
      <View style={styles.row}>
        {loading ? <ActivityIndicator color={fg} /> : icon}
        <AppText variant="button" style={{ color: fg }}>
          {title}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: Radius.md,
    overflow: 'hidden',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
});
