import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';

/** Znak aplikacije (zaobljeni kvadrat sa gradijentom) i, opciono, naziv ispod njega. */
export function Logo({ size = 72, naziv = true }: { size?: number; naziv?: boolean }) {
  return (
    <View style={styles.wrap}>
      <Image
        source={require('../../../assets/images/logo.png')}
        accessibilityLabel="GlajbMe logo"
        contentFit="contain"
        transition={300}
        style={[
          styles.znak,
          { width: size, height: size, borderRadius: size * 0.22, shadowOpacity: 0.28, shadowRadius: size * 0.2 },
        ]}
      />
      {naziv ? (
        <AppText variant="title" style={styles.naziv}>
          GlajbMe
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 10 },
  znak: {
    shadowColor: '#11a0db',
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  naziv: { color: '#3fae8c', letterSpacing: 0.4 },
});
