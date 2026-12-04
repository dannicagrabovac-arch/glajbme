import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Logo } from '@/components/ui/Logo';
import { Screen } from '@/components/ui/Screen';

type Props = { naslov: string; opis: string; children: React.ReactNode };

/** Zajednicki raspored ekrana za prijavu i registraciju: logo, naslov, opis, forma. */
export function AuthLayout({ naslov, opis, children }: Props) {
  return (
    <Screen>
      <View style={styles.logo}>
        <Logo />
      </View>
      <View style={styles.header}>
        <AppText variant="heading" style={styles.center}>
          {naslov}
        </AppText>
        <AppText variant="body" style={styles.center}>
          {opis}
        </AppText>
      </View>
      <View style={styles.form}>{children}</View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  logo: { alignItems: 'center', marginTop: '12%', marginBottom: '16%' },
  header: { gap: 4, marginBottom: 24 },
  center: { textAlign: 'center' },
  form: { gap: 14 },
});
