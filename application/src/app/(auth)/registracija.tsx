import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AuthLayout } from '@/components/AuthLayout';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PressableScale } from '@/components/ui/PressableScale';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Uloga } from '@/lib/api';
import { useAuth } from '@/lib/auth';

const ULOGE: { vrednost: Uloga; naziv: string }[] = [
  { vrednost: 'MARATONAC', naziv: 'Trkač' },
  { vrednost: 'VOLONTER', naziv: 'Volonter' },
];

export default function Registracija() {
  const { nacrt, postaviNacrt } = useAuth();
  const theme = useTheme();
  const [naziv, setNaziv] = useState(nacrt.naziv ?? '');
  const [email, setEmail] = useState(nacrt.email ?? '');
  const [uloga, setUloga] = useState<Uloga>(nacrt.uloga ?? 'MARATONAC');
  const [greska, setGreska] = useState('');

  function dalje() {
    if (naziv.trim().length < 2) return setGreska('Unesite ime i prezime.');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setGreska('Unesite ispravan email.');
    postaviNacrt({ naziv: naziv.trim(), email: email.trim(), uloga });
    router.push('/lozinka');
  }

  return (
    <AuthLayout nazad korak={1} naslov="Napravite novi nalog" opis="Unesite vaše podatke da bi ste napravili novi nalog">
      <Input value={naziv} onChangeText={setNaziv} icon="person-outline"
        placeholder="Ime Prezime" autoComplete="name" textContentType="name" />
      <Input
        value={email}
        onChangeText={setEmail}
        icon="mail-outline"
        placeholder="email@domain.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
      />

      <View style={[styles.uloge, { backgroundColor: theme.soft }]} accessibilityRole="radiogroup">
        {ULOGE.map((u) => {
          const aktivna = u.vrednost === uloga;
          return (
            <PressableScale
              key={u.vrednost}
              accessibilityRole="radio"
              accessibilityState={{ selected: aktivna }}
              onPress={() => setUloga(u.vrednost)}
              style={[styles.uloga, aktivna && { backgroundColor: theme.primary }]}>
              <Ionicons
                name={u.vrednost === 'VOLONTER' ? 'heart-outline' : 'walk-outline'}
                size={18}
                color={aktivna ? theme.onPrimary : theme.text}
              />
              <AppText variant="bodyBold" style={{ color: aktivna ? theme.onPrimary : theme.text }}>
                {u.naziv}
              </AppText>
            </PressableScale>
          );
        })}
      </View>

      {greska ? (
        <View style={[styles.greska, { backgroundColor: theme.dangerSoft }]}>
          <Ionicons name="alert-circle" size={18} color={theme.onDangerSoft} />
          <AppText variant="small" style={[styles.greskaTekst, { color: theme.onDangerSoft }]}>
            {greska}
          </AppText>
        </View>
      ) : null}
      <Button title="Nastavi dalje" onPress={dalje} />
      <AppText variant="small" color="textMuted" style={styles.uslovi}>
        Klikom na nastavi prihvatate uslove korišćenja i politiku privatnosti.
      </AppText>
      <Button title="Već imam nalog" variant="soft" onPress={() => router.replace('/prijava')} />
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  uloge: { flexDirection: 'row', borderRadius: Radius.md, padding: 4, gap: 4 },
  uloga: {
    flex: 1,
    minHeight: 46,
    borderRadius: Radius.sm,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greska: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: Radius.md },
  greskaTekst: { flex: 1 },
  uslovi: { textAlign: 'center', paddingHorizontal: 12 },
});
