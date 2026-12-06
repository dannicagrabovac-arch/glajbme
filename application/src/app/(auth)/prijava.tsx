import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AuthLayout } from '@/components/AuthLayout';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/lib/auth';

export default function Prijava() {
  const { prijava } = useAuth();
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [lozinka, setLozinka] = useState('');
  const [greska, setGreska] = useState('');
  const [salje, setSalje] = useState(false);

  async function potvrdi() {
    if (!email.trim() || !lozinka) {
      setGreska('Unesite email i šifru.');
      return;
    }
    setGreska('');
    setSalje(true);
    try {
      await prijava(email, lozinka);
    } catch (e) {
      setGreska(e instanceof Error ? e.message : 'Prijava nije uspela.');
      setSalje(false);
    }
  }

  return (
    <AuthLayout naslov="Ulogujte se u vaš nalog" opis="Unesite vaše podatke da bi ste pristupili nalogu">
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
      <Input
        value={lozinka}
        onChangeText={setLozinka}
        icon="lock-closed-outline"
        placeholder="Šifra"
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        onSubmitEditing={potvrdi}
      />
      {greska ? (
        <View style={[styles.greska, { backgroundColor: theme.dangerSoft }]}>
          <Ionicons name="alert-circle" size={18} color={theme.onDangerSoft} />
          <AppText variant="small" style={[styles.greskaTekst, { color: theme.onDangerSoft }]} accessibilityLiveRegion="polite">
            {greska}
          </AppText>
        </View>
      ) : null}
      <Button title="Prijavi se" variant="gradient" onPress={potvrdi} loading={salje} />
      <Link href="/registracija" style={{ alignSelf: 'center', paddingVertical: 8 }}>
        <AppText variant="bodyBold" color="accent">
          Nemate nalog? Napravite novi nalog
        </AppText>
      </Link>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  greska: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: Radius.md },
  greskaTekst: { flex: 1 },
});
