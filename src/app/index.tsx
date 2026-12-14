import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActivityRings } from '@/components/ActivityRings';
import { Header } from '@/components/Header';
import { ReminderCard } from '@/components/ReminderCard';
import { vehicle } from '@/data';
import { useReminders } from '@/hooks/useReminders';
import { useTheme } from '@/theme';

export default function HomeScreen() {
  const { colors, font, spacing } = useTheme();
  const { items, rings, done, snooze } = useReminders();
  const overdueCount = items.filter((item) => item.status === 'overdue' && !item.snoozed).length;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl * 3 }}>
        <Header vehicle={vehicle} />
        <ActivityRings rings={rings} remaining={items.length} />

        <View style={styles.sectionHeader}>
          <Text style={[font.heading, { color: colors.text }]}>Needs attention</Text>
          <Text style={[font.label, { color: overdueCount > 0 ? colors.status.overdue : colors.textMuted }]}>
            {overdueCount > 0 ? `${overdueCount} overdue` : `${items.length} upcoming`}
          </Text>
        </View>

        <View style={{ gap: spacing.sm }}>
          {items.map((item) => (
            <ReminderCard key={item.id} item={item} onDone={done} onSnooze={snooze} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  sectionHeader: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
});
