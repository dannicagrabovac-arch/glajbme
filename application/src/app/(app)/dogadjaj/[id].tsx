import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { TrkacEkran } from '@/components/TrkacEkran';
import { VolonterEkran } from '@/components/VolonterEkran';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { useTheme } from '@/hooks/use-theme';
import { api, type Dogadjaj } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function DogadjajStranica() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { korisnik } = useAuth();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [dogadjaj, setDogadjaj] = useState<Dogadjaj | null>(null);
  const [greska, setGreska] = useState('');
  const [pokusaj, setPokusaj] = useState(0);

  useEffect(() => {
    let otkazano = false;
    api
      .dogadjaj(Number(id))
      .then((d) => {
        if (otkazano) return;
        setDogadjaj(d);
        setGreska('');
      })
      .catch((e) => !otkazano && setGreska(e instanceof Error ? e.message : 'Dogadjaj nije učitan.'));
    return () => {
      otkazano = true;
    };
  }, [id, pokusaj]);

  if (dogadjaj && korisnik) {
    return korisnik.uloga === 'VOLONTER' ? <VolonterEkran dogadjaj={dogadjaj} /> : <TrkacEkran dogadjaj={dogadjaj} />;
  }

  return (
    <View style={[styles.centar, { backgroundColor: theme.background, paddingTop: insets.top }]}>
      <View style={[styles.nazad, { top: insets.top + 8 }]}>
        <IconButton icon="chevron-back" label="Nazad" onPress={() => router.back()} />
      </View>
      {greska ? (
        <View style={styles.poruka}>
          <AppText variant="body" color="textMuted" style={{ textAlign: 'center' }}>
            {greska}
          </AppText>
          <Button title="Pokušaj ponovo" onPress={() => {
              setGreska('');
              setPokusaj((p) => p + 1);
            }} />
        </View>
      ) : (
        <ActivityIndicator color={theme.tint} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  centar: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  nazad: { position: 'absolute', left: 16 },
  poruka: { gap: 16, padding: 24, alignItems: 'stretch' },
});
