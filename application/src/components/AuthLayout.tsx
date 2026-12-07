import { router } from 'expo-router';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';
import { Logo } from '@/components/ui/Logo';
import { MaxContentWidth } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  naslov: string;
  opis: string;
  children: React.ReactNode;
  /** prikazuje dugme za povratak na prethodni korak */
  nazad?: boolean;
  /** redni broj koraka registracije (od ukupno UKUPNO_KORAKA) */
  korak?: number;
};

export const UKUPNO_KORAKA = 4;

function vratiSe() {
  if (router.canGoBack()) router.back();
  else router.replace('/prijava');
}

/** Zajednicki raspored ekrana za prijavu i registraciju: zaglavlje sa logom i naslovom, ispod forma. */
export function AuthLayout({ naslov, opis, children, nazad, korak }: Props) {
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
          {nazad ? (
            <IconButton
              icon="chevron-back"
              label="Nazad"
              size={44}
              onPress={vratiSe}
              style={[styles.nazad, { top: insets.top + 12, backgroundColor: theme.card }]}
            />
          ) : null}
          <Animated.View entering={FadeIn.duration(500)}>
            <Logo size={76} />
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(120).duration(420)} style={styles.tekst}>
            {korak ? (
              <View style={styles.koraci} accessibilityLabel={`Korak ${korak} od ${UKUPNO_KORAKA}`}>
                {Array.from({ length: UKUPNO_KORAKA }, (_, i) => (
                  <View
                    key={i}
                    style={[styles.tacka, i < korak ? { backgroundColor: theme.tint, width: 22 } : { backgroundColor: theme.cardBorder }]}
                  />
                ))}
              </View>
            ) : null}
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
  nazad: { position: 'absolute', left: 18, zIndex: 2 },
  koraci: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: 6 },
  tacka: { width: 8, height: 8, borderRadius: 4 },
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
