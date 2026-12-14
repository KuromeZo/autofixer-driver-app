import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

/** Floating button at the bottom of the screen. */
export function AskMechanicButton({ onPress }: { onPress: () => void }) {
  const { colors, font, radius, spacing, maxFontScale } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Animated.View
      entering={FadeInDown.delay(700).springify().dampingRatio(0.75)}
      style={[styles.wrapper, { bottom: insets.bottom + spacing.lg }]}
    >
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityHint="Opens a tip and your recent costs"
        style={({ pressed }) => [
          styles.button,
          {
            backgroundColor: colors.primary,
            borderRadius: radius.pill,
            shadowColor: colors.primary,
            transform: [{ scale: pressed ? 0.97 : 1 }],
          },
        ]}
      >
        <Text style={[font.subheading, { color: colors.onPrimary }]} maxFontSizeMultiplier={maxFontScale.heading}>
          ✦ Ask AI mechanic
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  button: {
    paddingHorizontal: 28,
    paddingVertical: 15,
    elevation: 6,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
});
