import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MaxContentWidth } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  children: React.ReactNode;
  /** true: sadrzaj se skroluje (forme, liste). false: fiksni raspored. */
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
};

/** Pozadina, safe area, tastatura i centriranje sadrzaja na sirokim ekranima. */
export function Screen({ children, scroll = true, contentStyle }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const inner = [
    styles.inner,
    { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 },
    contentStyle,
  ];

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={inner}>{children}</View>
        </ScrollView>
      ) : (
        <View style={[styles.scroll, styles.fixed]}>
          <View style={inner}>{children}</View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { flexGrow: 1 },
  fixed: { flex: 1 },
  inner: {
    flexGrow: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: 22,
  },
});
