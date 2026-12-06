import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { slikaUrl } from '@/lib/config';

type Props = {
  naziv: string;
  slika?: string | null;
  /** lokalni URI (pregled pre cuvanja) ima prednost nad slikom sa servera */
  uri?: string;
  size?: number;
};

export function Avatar({ naziv, slika, uri, size = 48 }: Props) {
  const theme = useTheme();
  const izvor = uri ?? slikaUrl(slika);
  const inicijali = naziv
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((r) => r[0]?.toUpperCase())
    .join('');

  return (
    <View
      style={[
        styles.base,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: theme.soft },
      ]}>
      {izvor ? (
        <Image source={{ uri: izvor }} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} />
      ) : (
        <AppText variant="heading" style={{ color: Brand.navy, fontSize: size * 0.36 }}>
          {inicijali || '?'}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
