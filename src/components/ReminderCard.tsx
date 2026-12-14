import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { useTheme } from '@/theme';
import type { ReminderView } from '@/types';
import { haptics } from '@/utils/haptics';

/** Time to show the filled check before the card leaves the list. */
const CHECK_HOLD_MS = 320;

interface Props {
  item: ReminderView;
  onDone: (id: string) => void;
  onSnooze: (id: string) => void;
}

/**
 * Compact reminder row. Urgency is shown by the stripe and the reason text.
 * The check circle uses the category colour, matching the ring it fills.
 */
export function ReminderCard({ item, onDone, onSnooze }: Props) {
  const { colors, font, spacing, radius, maxFontScale } = useTheme();
  const [checked, setChecked] = useState(false);
  const statusColor = item.snoozed ? colors.textMuted : colors.status[item.status];
  const categoryColor = colors.category[item.category];
  const reason = item.snoozed ? `Snoozed · ${item.reason}` : item.reason;

  // Let the check animation play, then remove the card.
  useEffect(() => {
    if (!checked) return;
    const timer = setTimeout(() => onDone(item.id), CHECK_HOLD_MS);
    return () => clearTimeout(timer);
  }, [checked, item.id, onDone]);

  const handleCheck = () => {
    if (checked) return;
    haptics.done();
    setChecked(true);
  };

  const handleSnooze = () => {
    if (checked) return;
    haptics.snooze();
    onSnooze(item.id);
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.md,
          opacity: item.snoozed ? 0.7 : 1,
        },
      ]}
    >
      <View style={[styles.stripe, { backgroundColor: statusColor }]} />

      <Pressable
        onPress={handleCheck}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={`Mark ${item.title} as done`}
        hitSlop={10}
        style={({ pressed }) => [
          styles.check,
          { borderColor: categoryColor, transform: [{ scale: pressed && !checked ? 0.9 : 1 }] },
        ]}
      >
        {checked && (
          <Animated.View
            entering={ZoomIn.springify().dampingRatio(0.55)}
            style={[styles.checkFill, { backgroundColor: categoryColor }]}
          >
            <Text style={[styles.checkMark, { color: colors.onPrimary }]}>✓</Text>
          </Animated.View>
        )}
      </Pressable>

      <View style={styles.texts}>
        <Text
          style={[font.subheading, { color: checked ? colors.textMuted : colors.text }]}
          numberOfLines={1}
        >
          {item.title}
        </Text>
        <Text style={[font.caption, { color: colors.textMuted }]} numberOfLines={1}>
          <Text style={{ color: checked ? colors.status.ok : statusColor }}>{checked ? 'Done' : reason}</Text>
          {item.note ? ` · ${item.note}` : ''}
        </Text>
      </View>

      {!item.snoozed && (
        <Pressable
          onPress={handleSnooze}
          disabled={checked}
          accessibilityRole="button"
          accessibilityLabel={`Snooze ${item.title}`}
          hitSlop={8}
          style={({ pressed }) => [
            styles.later,
            {
              backgroundColor: colors.surfaceMuted,
              borderRadius: radius.pill,
              marginRight: spacing.md,
              opacity: checked ? 0.4 : pressed ? 0.6 : 1,
            },
          ]}
        >
          <Text style={[font.caption, { color: colors.textMuted }]} maxFontSizeMultiplier={maxFontScale.tight}>
            Later
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
  stripe: { alignSelf: 'stretch', width: 4 },
  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    marginHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkFill: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  checkMark: { fontSize: 14, fontWeight: '800', lineHeight: 16 },
  texts: { flex: 1, gap: 2, paddingVertical: 12, paddingRight: 8 },
  later: { paddingHorizontal: 12, paddingVertical: 6 },
});
