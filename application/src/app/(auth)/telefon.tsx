import { Redirect } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { AuthLayout } from '@/components/AuthLayout';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Greska } from '@/components/ui/Greska';
import { useAuth } from '@/lib/auth';

export default function Telefon() {
  const { nacrt, registracija } = useAuth();
  const [broj, setBroj] = useState('');
  const [greska, setGreska] = useState('');
  const [salje, setSalje] = useState(false);

  if (!nacrt.lozinka) return <Redirect href="/registracija" />;

  async function zavrsi() {
    const cifre = broj.replace(/\D/g, '').replace(/^0+/, '');
    if (cifre.length < 8 || cifre.length > 10) return setGreska('Unesite ispravan broj telefona.');
    setGreska('');
    setSalje(true);
    try {
      await registracija(`+381${cifre}`);
    } catch (e) {
      setGreska(e instanceof Error ? e.message : 'Registracija nije uspela.');
      setSalje(false);
    }
  }

  return (
    <AuthLayout
      naslov="Dodaj broj telefona"
      opis={
        nacrt.uloga === 'VOLONTER'
          ? 'Unesi kontakt telefon da te organizatori mogu kontaktirati.'
          : 'Unesi kontakt telefon da volonter može da te kontaktira ako zatražiš pomoć.'
      }>
      <AppText variant="label" color="accent" style={styles.korak}>
        Korak 3 od 3
      </AppText>
      <Input
        label="Broj telefona"
        icon="call-outline"
        prefix="+381"
        value={broj}
        onChangeText={setBroj}
        placeholder="6X XXX XXXX"
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        onSubmitEditing={zavrsi}
      />
      {greska ? <Greska tekst={greska} /> : null}
      <Button title="Završi registraciju" variant="gradient" onPress={zavrsi} loading={salje} />
      <AppText variant="smallBold" color="textMuted" style={styles.sledece}>
        Sledeće: izbor događaja
      </AppText>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  korak: { textAlign: 'center' },
  sledece: { textAlign: 'center' },
});
