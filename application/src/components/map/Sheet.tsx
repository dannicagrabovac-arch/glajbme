import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MaxContentWidth } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = { children: React.ReactNode; onLayout: (visina: number) => void };

/** Donji panel preko mape (zaobljen gore); prijavljuje svoju visinu da mapa zna koliko prostora je prekriveno. */
export function Sheet({ children, onLayout }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const merenje = (e: LayoutChangeEvent) => onLayout(e.nativeEvent.layout.height);

  return (
    <View pointerEvents="box-none" style={styles.spoljni}>
      <View
        onLayout={merenje}
        style={[
          styles.panel,
          { backgroundColor: theme.background, paddingBottom: insets.bottom + 14, borderColor: theme.cardBorder },
        ]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  spoljni: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  panel: {
    width: '100%',
    maxWidth: MaxContentWidth,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: 0,
    paddingTop: 16,
    paddingHorizontal: 16,
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
    elevation: 8,
  },
});
