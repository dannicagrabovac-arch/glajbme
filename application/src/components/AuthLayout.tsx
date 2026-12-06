import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Logo } from '@/components/ui/Logo';
import { MaxContentWidth } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = { naslov: string; opis: string; children: React.ReactNode };

/** Zajednicki raspored ekrana za prijavu i registraciju: zaglavlje sa logom i naslovom, ispod forma. */
export function AuthLayout({ naslov, opis, children }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={[styles.zaglavlje, { backgroundColor: theme.soft, paddingTop: insets.top + 28 }]}>
          <View style={[styles.krug, styles.krugGore, { backgroundColor: theme.tint }]} />
          <View style={[styles.krug, styles.krugDole, { backgroundColor: theme.success }]} />
          <Animated.View entering={FadeIn.duration(500)}>
            <Logo size={76} />
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(120).duration(420)} style={styles.tekst}>
            <AppText variant="title" style={styles.center}>
              {naslov}
            </AppText>
            <AppText variant="body" color="textMuted" style={styles.center}>
              {opis}
            </AppText>
          </Animated.View>
        </View>

        <Animated.View
          entering={FadeInDown.delay(220).duration(450)}
          style={[styles.form, { paddingBottom: insets.bottom + 24 }]}>
          {children}
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { flexGrow: 1 },
  zaglavlje: {
    alignItems: 'center',
    gap: 18,
    paddingBottom: 32,
    paddingHorizontal: 22,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    overflow: 'hidden',
  },
  krug: { position: 'absolute', borderRadius: 999, opacity: 0.16 },
  krugGore: { width: 220, height: 220, top: -90, left: -70 },
  krugDole: { width: 160, height: 160, bottom: -60, right: -40 },
  tekst: { gap: 4, maxWidth: MaxContentWidth },
  center: { textAlign: 'center' },
  form: {
    gap: 14,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: 22,
    paddingTop: 28,
  },
});
