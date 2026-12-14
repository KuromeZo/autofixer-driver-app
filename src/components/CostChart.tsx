import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';
import Svg, { Line } from 'react-native-svg';

import { monthLabel, monthLongLabel, summarizeCosts } from '@/logic/costs';
import { formatNumber } from '@/logic/format';
import { useTheme, withAlpha } from '@/theme';
import type { CostHistory } from '@/types';
import { haptics } from '@/utils/haptics';

const PLOT_HEIGHT = 112;
/** Room above the tallest bar for its spring overshoot. */
const HEADROOM = 8;
const BAR_WIDTH = 22;
const GUTTER = 44;

interface BarProps {
  height: number;
  delay: number;
  color: string;
}

function Bar({ height, delay, color }: BarProps) {
  const value = useSharedValue(0);

  useEffect(() => {
    value.value = withDelay(delay, withSpring(height, { duration: 700, dampingRatio: 0.75 }));
  }, [height, delay, value]);

  const style = useAnimatedStyle(() => ({ height: value.value }));
  return <Animated.View style={[styles.bar, { backgroundColor: color }, style]} />;
}

interface Props {
  title: string;
  history: CostHistory;
  /** Delay before the bars start growing, so they follow the sheet's entrance. */
  delay?: number;
}

/**
 * Monthly costs as columns with a dashed average line. The header shows the total,
 * or the tapped month (tap it again to go back), so no labels sit inside the plot.
 */
export function CostChart({ title, history, delay = 0 }: Props) {
  const { colors, font, spacing, maxFontScale } = useTheme();
  const summary = summarizeCosts(history);
  const [selected, setSelected] = useState<string | null>(null);
  const selectedMonth = history.months.find((m) => m.month === selected);
  const scale = summary.max > 0 ? PLOT_HEIGHT / summary.max : 0;
  const averageY = HEADROOM + PLOT_HEIGHT - summary.average * scale;

  const toggle = (month: string) => {
    haptics.select();
    setSelected((current) => (current === month ? null : month));
  };

  return (
    <View style={{ gap: spacing.md }}>
      <View>
        <Text style={[font.subheading, { color: colors.text }]}>{title}</Text>
        <Animated.View key={selected ?? 'total'} entering={FadeIn.duration(200)}>
          <Text style={[font.caption, { color: colors.textMuted, marginTop: spacing.xs }]}>
            {selectedMonth ? monthLongLabel(selectedMonth.month) : 'Total, last 6 months · tap a month'}
          </Text>
          <Text style={[font.number, { color: colors.text }]}>
            {formatNumber(selectedMonth ? selectedMonth.amount : summary.total)}
            <Text style={[font.label, { color: colors.textMuted }]}> {history.currency}</Text>
          </Text>
        </Animated.View>
      </View>

      <View>
        <View style={styles.row}>
          <View style={[styles.plot, { height: HEADROOM + PLOT_HEIGHT, borderBottomColor: colors.border }]}>
            {history.months.map((m, index) => {
              const isSelected = m.month === selected;
              const dimmed = selected !== null && !isSelected;
              return (
                <Pressable
                  key={m.month}
                  onPress={() => toggle(m.month)}
                  style={styles.column}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={`${monthLongLabel(m.month)}: ${formatNumber(m.amount)} ${history.currency}`}
                >
                  <Bar
                    height={m.amount * scale}
                    delay={delay + index * 70}
                    color={dimmed ? withAlpha(colors.primary, 0.35) : colors.primary}
                  />
                </Pressable>
              );
            })}

            {/* Average reference line, drawn over the bars. */}
            <Svg style={[styles.average, { top: averageY - 1 }]} height={2} width="100%">
              <Line x1="0" y1="1" x2="100%" y2="1" stroke={colors.textMuted} strokeWidth={1.5} strokeDasharray="6 4" />
            </Svg>
          </View>

          <View style={[styles.gutter, { top: averageY - 14 }]}>
            <Text style={[font.caption, { color: colors.textMuted }]} maxFontSizeMultiplier={maxFontScale.tight} numberOfLines={1}>
              avg
            </Text>
            <Text style={[font.caption, { color: colors.textMuted }]} maxFontSizeMultiplier={maxFontScale.tight} numberOfLines={1}>
              {formatNumber(summary.average)}
            </Text>
          </View>
        </View>

        <View style={[styles.months, { marginTop: spacing.xs, marginRight: GUTTER }]}>
          {history.months.map((m) => (
            <Text
              key={m.month}
              style={[font.caption, styles.month, { color: m.month === selected ? colors.text : colors.textMuted }]}
              maxFontSizeMultiplier={maxFontScale.tight}
              numberOfLines={1}
            >
              {monthLabel(m.month)}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  plot: { flex: 1, flexDirection: 'row', marginRight: GUTTER, borderBottomWidth: StyleSheet.hairlineWidth },
  column: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  bar: { width: BAR_WIDTH, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  average: { position: 'absolute', left: 0, right: 0, pointerEvents: 'none' },
  gutter: { position: 'absolute', right: 0, width: GUTTER - 6 },
  months: { flexDirection: 'row' },
  month: { flex: 1, textAlign: 'center' },
});
