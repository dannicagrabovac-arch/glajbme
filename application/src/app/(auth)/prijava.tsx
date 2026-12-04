import { Link } from 'expo-router';
import { useState } from 'react';

import { AuthLayout } from '@/components/AuthLayout';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/lib/auth';

export default function Prijava() {
  const { prijava } = useAuth();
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
        placeholder="Šifra"
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        onSubmitEditing={potvrdi}
      />
      {greska ? (
        <AppText variant="small" color="danger" accessibilityLiveRegion="polite">
          {greska}
        </AppText>
      ) : null}
      <Button title="Potvrdi" variant="gradient" onPress={potvrdi} loading={salje} />
      <Link href="/registracija" style={{ alignSelf: 'center', paddingVertical: 8 }}>
        <AppText variant="bodyBold" color="accent">
          Nemate nalog? Napravite novi nalog
        </AppText>
      </Link>
    </AuthLayout>
  );
}
