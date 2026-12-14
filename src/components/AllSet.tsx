import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

import { useTheme, withAlpha } from '@/theme';

interface Props {
  carName: string;
  onStartOver: () => void;
}

/** Shown when every ring is closed. */
export function AllSet({ carName, onStartOver }: Props) {
  const { colors, font, spacing, radius } = useTheme();

  return (
    <Animated.View
      entering={FadeInDown.delay(250).springify().dampingRatio(0.7)}
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.xl, gap: spacing.sm },
      ]}
    >
      <Animated.View
        entering={ZoomIn.delay(450).springify().dampingRatio(0.5)}
        style={[styles.badge, { backgroundColor: withAlpha(colors.status.ok, 0.15) }]}
      >
        <Text style={[styles.check, { color: colors.status.ok }]}>✓</Text>
      </Animated.View>

      <Text style={[font.title, { color: colors.text }]}>All set</Text>
      <Text style={[font.body, styles.centered, { color: colors.textMuted }]}>
        Documents, service and parts are up to date for your {carName}.
      </Text>

      <Pressable
        onPress={onStartOver}
        accessibilityRole="button"
        hitSlop={8}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: colors.surfaceMuted, borderRadius: radius.pill, marginTop: spacing.md, opacity: pressed ? 0.6 : 1 },
        ]}
      >
        <Text style={[font.label, { color: colors.text }]}>Start over</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', borderWidth: StyleSheet.hairlineWidth },
  badge: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  check: { fontSize: 32, fontWeight: '700' },
  centered: { textAlign: 'center' },
  button: { paddingHorizontal: 20, paddingVertical: 10 },
});
