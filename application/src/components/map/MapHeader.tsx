import { router } from 'expo-router';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { IconButton } from '@/components/ui/IconButton';
import { MaxContentWidth, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  natpis: string;
  naslov: string;
  status?: { text: string; tone: 'success' | 'neutral' | 'danger' };
  onLayout: (visina: number) => void;
};

/** Plutajuće zaglavlje preko mape: nazad, naziv dogadjaja i status. */
export function MapHeader({ natpis, naslov, status, onLayout }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const merenje = (e: LayoutChangeEvent) => onLayout(e.nativeEvent.layout.y + e.nativeEvent.layout.height);

  return (
    <View pointerEvents="box-none" style={[styles.spoljni, { paddingTop: insets.top + 8 }]} onLayout={merenje}>
      <View style={[styles.kartica, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
        <IconButton icon="chevron-back" label="Nazad" size={44} onPress={() => router.back()} />
        <View style={styles.tekst}>
          <AppText variant="label" color="accent">
            {natpis}
          </AppText>
          <AppText variant="heading" numberOfLines={1}>
            {naslov}
          </AppText>
        </View>
        {status ? <Badge text={status.text} tone={status.tone} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  spoljni: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  kartica: {
    width: '100%',
    maxWidth: MaxContentWidth,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 8,
    paddingRight: 12,
    borderRadius: Radius.lg,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  tekst: { flex: 1 },
});
