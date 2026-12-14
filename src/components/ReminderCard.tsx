import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme';
import type { ReminderView } from '@/types';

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
  const { colors, font, spacing, radius } = useTheme();
  const statusColor = item.snoozed ? colors.textMuted : colors.status[item.status];
  const reason = item.snoozed ? `Snoozed · ${item.reason}` : item.reason;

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
        onPress={() => onDone(item.id)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: false }}
        accessibilityLabel={`Mark ${item.title} as done`}
        hitSlop={10}
        style={({ pressed }) => [
          styles.check,
          { borderColor: colors.category[item.category], transform: [{ scale: pressed ? 0.9 : 1 }] },
        ]}
      />

      <View style={styles.texts}>
        <Text style={[font.subheading, { color: colors.text }]} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={[font.caption, { color: colors.textMuted }]} numberOfLines={1}>
          <Text style={{ color: statusColor }}>{reason}</Text>
          {item.note ? ` · ${item.note}` : ''}
        </Text>
      </View>

      {!item.snoozed && (
        <Pressable
          onPress={() => onSnooze(item.id)}
          accessibilityRole="button"
          accessibilityLabel={`Snooze ${item.title}`}
          hitSlop={8}
          style={({ pressed }) => [
            styles.later,
            { backgroundColor: colors.surfaceMuted, borderRadius: radius.pill, marginRight: spacing.md, opacity: pressed ? 0.6 : 1 },
          ]}
        >
          <Text style={[font.caption, { color: colors.textMuted }]}>Later</Text>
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
  check: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, marginHorizontal: 14 },
  texts: { flex: 1, gap: 2, paddingVertical: 12, paddingRight: 8 },
  later: { paddingHorizontal: 12, paddingVertical: 6 },
});
