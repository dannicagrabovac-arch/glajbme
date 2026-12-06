import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Alert, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { Screen } from '@/components/ui/Screen';
import { Brand, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function Podesavanja() {
  const theme = useTheme();
  const { korisnik, odjava } = useAuth();
  if (!korisnik) return null;

  function obrisiNalog() {
    Alert.alert('Brisanje naloga', 'Nalog i svi podaci biće trajno obrisani. Ovo se ne može vratiti.', [
      { text: 'Odustani', style: 'cancel' },
      {
        text: 'Obriši',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.obrisiNalog(korisnik!.id);
            await odjava();
          } catch (e) {
            Alert.alert('Greška', e instanceof Error ? e.message : 'Nalog nije obrisan.');
          }
        },
      },
    ]);
  }

  return (
    <Screen>
      <View style={styles.vrh}>
        <IconButton icon="chevron-back" label="Nazad" onPress={() => router.back()} />
        <AppText variant="label" color="accent">
          GlajbMe / Podešavanja
        </AppText>
      </View>
      <AppText variant="display" style={styles.naslov}>
        Podešavanja
      </AppText>

      <Animated.View entering={FadeInDown.delay(80).duration(420)} style={[styles.profil, { backgroundColor: theme.soft }]}>
        <View style={[styles.krug, styles.krugGore, { backgroundColor: theme.tint }]} />
        <View style={[styles.krug, styles.krugDole, { backgroundColor: theme.success }]} />
        <LinearGradient
          colors={[Brand.blue, Brand.green]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.prsten}>
          <Animated.View entering={FadeIn.delay(250).duration(450)} style={[styles.okvir, { backgroundColor: theme.card }]}>
            <Avatar naziv={korisnik.naziv} slika={korisnik.slika} size={64} />
          </Animated.View>
        </LinearGradient>
        <View style={styles.flex}>
          <AppText variant="heading">{korisnik.naziv}</AppText>
          <View style={styles.podatak}>
            <Ionicons name="mail-outline" size={14} color={theme.accent} />
            <AppText variant="small" color="textMuted" style={styles.flex} numberOfLines={1}>
              {korisnik.email}
            </AppText>
          </View>
          {korisnik.telefon ? (
            <View style={styles.podatak}>
              <Ionicons name="call-outline" size={14} color={theme.accent} />
              <AppText variant="small" color="textMuted">
                {korisnik.telefon}
              </AppText>
            </View>
          ) : null}
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(180).duration(420)}>
      <PressableScale
        accessibilityRole="button"
        onPress={() => router.push('/slika')}
        style={[styles.red, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        <View style={[styles.ikona, { backgroundColor: theme.soft }]}>
          <Ionicons name="image-outline" size={20} color={theme.accent} />
        </View>
        <AppText variant="bodyBold" style={styles.flex}>
          Promeni sliku
        </AppText>
        <Ionicons name="chevron-forward" size={20} color={theme.textMuted} />
      </PressableScale>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(280).duration(420)} style={styles.dno}>
        <Button
          title="Odjavi se"
          variant="primary"
          onPress={() => void odjava()}
          icon={<Ionicons name="log-out-outline" size={20} color={theme.onPrimary} />}
        />
        <Button
          title="Obriši nalog"
          variant="dangerSoft"
          onPress={obrisiNalog}
          icon={<Ionicons name="trash-outline" size={20} color={theme.onDangerSoft} />}
        />
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  vrh: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  naslov: { marginTop: 18, marginBottom: 18 },
  profil: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 18,
    borderRadius: Radius.xl,
    marginBottom: 14,
    overflow: 'hidden',
  },
  krug: { position: 'absolute', borderRadius: 999, opacity: 0.16 },
  krugGore: { width: 160, height: 160, top: -70, left: -50 },
  krugDole: { width: 120, height: 120, bottom: -50, right: -30 },
  prsten: { padding: 3, borderRadius: 999 },
  okvir: { padding: 3, borderRadius: 999 },
  podatak: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  ikona: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  red: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 60,
    paddingHorizontal: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  dno: { marginTop: 'auto', paddingTop: 32, gap: 10 },
});
