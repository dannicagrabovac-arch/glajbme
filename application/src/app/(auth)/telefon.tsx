import { Redirect } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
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
    <Screen contentStyle={styles.content}>
      <View style={styles.form}>
        <AppText variant="label" color="accent">
          Korak 3 od 3
        </AppText>
        <AppText variant="display">Dodaj broj telefona</AppText>
        <AppText variant="body" color="textMuted">
          {nacrt.uloga === 'VOLONTER'
            ? 'Unesi kontakt telefon da te organizatori mogu kontaktirati.'
            : 'Unesi kontakt telefon da volonter može da te kontaktira ako zatražiš pomoć.'}
        </AppText>
        <View style={styles.polje}>
          <Input
            label="Broj telefona"
            prefix="+381"
            value={broj}
            onChangeText={setBroj}
            placeholder="6X XXX XXXX"
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            onSubmitEditing={zavrsi}
          />
        </View>
        {greska ? (
          <AppText variant="small" color="danger">
            {greska}
          </AppText>
        ) : null}
        <Button title="Završi registraciju" variant="gradient" onPress={zavrsi} loading={salje} />
        <AppText variant="smallBold" color="textMuted">
          Sledeće: izbor događaja
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: 'center' },
  form: { gap: 12 },
  polje: { marginTop: 8 },
});
