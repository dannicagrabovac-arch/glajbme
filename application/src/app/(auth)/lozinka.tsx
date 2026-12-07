import { Redirect, router } from 'expo-router';
import { useState } from 'react';

import { AuthLayout } from '@/components/AuthLayout';
import { Greska } from '@/components/ui/Greska';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/lib/auth';

export default function Lozinka() {
  const { nacrt, postaviNacrt } = useAuth();
  const [lozinka, setLozinka] = useState('');
  const [potvrda, setPotvrda] = useState('');
  const [greska, setGreska] = useState('');

  // Direktan ulazak na ovaj ekran (bez prvog koraka) vraca na pocetak registracije
  if (!nacrt.email) return <Redirect href="/registracija" />;

  function potvrdi() {
    if (lozinka.length < 6) return setGreska('Šifra mora imati najmanje 6 znakova.');
    if (lozinka !== potvrda) return setGreska('Šifre se ne poklapaju.');
    postaviNacrt({ lozinka });
    router.push('/profilna-slika');
  }

  return (
    <AuthLayout nazad korak={2} naslov="Unesite šifru" opis="Unesite novu šifru i potvrdite je">
      <Input value={lozinka} onChangeText={setLozinka} icon="lock-closed-outline" placeholder="Šifra" secureTextEntry textContentType="newPassword" />
      <Input
        value={potvrda}
        onChangeText={setPotvrda}
        icon="shield-checkmark-outline"
        placeholder="Potvrdite šifru"
        secureTextEntry
        textContentType="newPassword"
        onSubmitEditing={potvrdi}
      />
      {greska ? <Greska tekst={greska} /> : null}
      <Button title="Potvrdi" onPress={potvrdi} />
    </AuthLayout>
  );
}
