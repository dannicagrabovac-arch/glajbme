import { Ionicons } from '@expo/vector-icons';
import { StyleSheet } from 'react-native';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Crvena kartica sa porukom o gresci u formi. */
export function Greska({ tekst }: { tekst: string }) {
  const theme = useTheme();
  return (
    <Animated.View
      entering={FadeInDown.duration(250)}
      exiting={FadeOut.duration(150)}
      style={[styles.kutija, { backgroundColor: theme.dangerSoft }]}>
      <Ionicons name="alert-circle" size={18} color={theme.onDangerSoft} />
      <AppText variant="small" style={[styles.tekst, { color: theme.onDangerSoft }]} accessibilityLiveRegion="polite">
        {tekst}
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  kutija: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: Radius.md },
  tekst: { flex: 1 },
});
