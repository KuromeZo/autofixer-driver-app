import { useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, FadeOutRight, LinearTransition } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActivityRings } from '@/components/ActivityRings';
import { AllSet } from '@/components/AllSet';
import { AskMechanicButton } from '@/components/AskMechanicButton';
import { Header } from '@/components/Header';
import { MechanicSheet, type MechanicSheetHandle } from '@/components/MechanicSheet';
import { ReminderCard } from '@/components/ReminderCard';
import { vehicle } from '@/data';
import { useReminders } from '@/hooks/useReminders';
import { useTheme } from '@/theme';
import { haptics } from '@/utils/haptics';

/** Room under the list so the floating button never covers the last card. */
const BUTTON_CLEARANCE = 96;

/** Cards slide into their new place when one is removed or snoozed. */
const cardLayout = LinearTransition.springify().dampingRatio(0.85);

export default function HomeScreen() {
  const { colors, font, spacing, maxFontScale } = useTheme();
  const insets = useSafeAreaInsets();
  const { items, rings, allSet, done, snooze, reset } = useReminders();
  const mechanicSheet = useRef<MechanicSheetHandle>(null);
  const overdueCount = items.filter((item) => item.status === 'overdue' && !item.snoozed).length;

  // Celebrate only the moment the last ring closes, not on mount.
  const wasAllSet = useRef(allSet);
  useEffect(() => {
    if (allSet && !wasAllSet.current) haptics.allSet();
    wasAllSet.current = allSet;
  }, [allSet]);

  const handleStartOver = () => {
    haptics.reset();
    reset();
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: insets.bottom + BUTTON_CLEARANCE }}>
        <Animated.View entering={FadeIn.duration(400)}>
          <Header vehicle={vehicle} />
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(100).springify().dampingRatio(0.8)}>
          <ActivityRings rings={rings} remaining={items.length} />
        </Animated.View>

        {allSet ? (
          <AllSet carName={`${vehicle.make} ${vehicle.model}`} onStartOver={handleStartOver} />
        ) : (
          <View style={{ gap: spacing.sm }}>
            <Animated.View entering={FadeIn.delay(250)} exiting={FadeOut.duration(150)} style={styles.sectionHeader}>
              <Text style={[font.heading, styles.sectionTitle, { color: colors.text }]}>Needs attention</Text>
              <Text
                style={[font.label, { color: overdueCount > 0 ? colors.status.overdue : colors.textMuted }]}
                maxFontSizeMultiplier={maxFontScale.tight}
              >
                {overdueCount > 0 ? `${overdueCount} overdue` : `${items.length} upcoming`}
              </Text>
            </Animated.View>

            {items.map((item, index) => (
              <Animated.View
                key={item.id}
                entering={FadeInDown.delay(300 + index * 60).springify().dampingRatio(0.8)}
                exiting={FadeOutRight.duration(220)}
                layout={cardLayout}
              >
                <ReminderCard item={item} onDone={done} onSnooze={snooze} />
              </Animated.View>
            ))}
          </View>
        )}
      </ScrollView>

      <AskMechanicButton onPress={() => mechanicSheet.current?.open()} />
      <MechanicSheet ref={mechanicSheet} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  sectionHeader: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, marginBottom: 4 },
  sectionTitle: { flexShrink: 1 },
});
