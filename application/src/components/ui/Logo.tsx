import { AppText } from '@/components/ui/AppText';

/** Tekstualni logo; boja je sredina plavo-zelenog gradijenta brenda. */
export function Logo({ size = 36 }: { size?: number }) {
  return (
    <AppText variant="display" style={{ color: '#3fae8c', fontSize: size, lineHeight: size * 1.2 }}>
      GlajbMe
    </AppText>
  );
}
