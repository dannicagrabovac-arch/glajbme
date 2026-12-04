import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AuthLayout } from '@/components/AuthLayout';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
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
    <AuthLayout naslov="Napravite novi nalog" opis="Unesite vaše podatke da bi ste napravili novi nalog">
      <Input value={naziv} onChangeText={setNaziv} placeholder="Ime Prezime" autoComplete="name" textContentType="name" />
      <Input
        value={email}
        onChangeText={setEmail}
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
            <Pressable
              key={u.vrednost}
              accessibilityRole="radio"
              accessibilityState={{ selected: aktivna }}
              onPress={() => setUloga(u.vrednost)}
              style={[styles.uloga, aktivna && { backgroundColor: theme.primary }]}>
              <AppText variant="bodyBold" style={{ color: aktivna ? theme.onPrimary : theme.text }}>
                {u.naziv}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {greska ? (
        <AppText variant="small" color="danger">
          {greska}
        </AppText>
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
  uloga: { flex: 1, minHeight: 44, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
  uslovi: { textAlign: 'center', paddingHorizontal: 12 },
});
