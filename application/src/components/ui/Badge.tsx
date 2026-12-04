import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useTheme } from '@/hooks/use-theme';

type Props = { text: string; tone?: 'success' | 'danger' | 'neutral' };

export function Badge({ text, tone = 'neutral' }: Props) {
  const theme = useTheme();
  const colors = {
    success: { bg: theme.successSoft, fg: theme.onSuccessSoft },
    danger: { bg: theme.dangerSoft, fg: theme.onDangerSoft },
    neutral: { bg: theme.soft, fg: theme.text },
  }[tone];
  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }]}>
      <AppText variant="label" style={{ color: colors.fg }}>
        {text}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, alignSelf: 'flex-start' },
});
