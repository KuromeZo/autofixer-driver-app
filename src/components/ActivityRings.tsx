import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { useTheme } from '@/theme';
import type { RingProgress } from '@/types';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const SIZE = 156;
const STROKE = 13;
const GAP = 3;
const FILL_DURATION = 900;

interface RingProps {
  radius: number;
  color: string;
  trackColor: string;
  progress: number;
  /** Delay before the first fill, so rings fill one after another on app open. */
  initialDelay: number;
}

function Ring({ radius, color, trackColor, progress, initialDelay }: RingProps) {
  const circumference = 2 * Math.PI * radius;
  const value = useSharedValue(0);
  const isFirstFill = useRef(true);

  useEffect(() => {
    const fill = withTiming(progress, { duration: FILL_DURATION, easing: Easing.out(Easing.cubic) });
    value.value = isFirstFill.current ? withDelay(initialDelay, fill) : fill;
    isFirstFill.current = false;
  }, [progress, initialDelay, value]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - value.value),
    // A round cap on a zero-length stroke would still draw a dot.
    strokeOpacity: value.value > 0.001 ? 1 : 0,
  }));

  const center = SIZE / 2;
  return (
    <>
      <Circle cx={center} cy={center} r={radius} stroke={trackColor} strokeWidth={STROKE} fill="none" />
      <AnimatedCircle
        cx={center}
        cy={center}
        r={radius}
        stroke={color}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeDasharray={`${circumference} ${circumference}`}
        fill="none"
        animatedProps={animatedProps}
      />
    </>
  );
}

interface Props {
  rings: RingProgress[];
  /** Items still to do, shown in the centre. */
  remaining: number;
}

/** Concentric rings (outer = first category) with a legend. */
export function ActivityRings({ rings, remaining }: Props) {
  const { colors, font, spacing, radius, maxFontScale } = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg }]}>
      <View
        style={styles.rings}
        accessible
        accessibilityLabel={`${remaining} to do. ${rings.map((r) => `${r.label} ${Math.round(r.progress * 100)} percent`).join(', ')}`}
      >
        <Svg width={SIZE} height={SIZE} style={styles.svg}>
          {rings.map((ring, index) => (
            <Ring
              key={ring.category}
              radius={(SIZE - STROKE) / 2 - index * (STROKE + GAP)}
              color={colors.category[ring.category]}
              trackColor={colors.ringTrack}
              progress={ring.progress}
              initialDelay={200 + index * 150}
            />
          ))}
        </Svg>
        <View style={styles.center}>
          {/* Keyed by the count so each change fades the new number in. */}
          <Animated.View key={remaining} entering={FadeIn.duration(250)} style={styles.centerContent}>
            <Text style={[font.number, { color: colors.text }]} maxFontSizeMultiplier={maxFontScale.tight}>
              {remaining}
            </Text>
            <Text
              style={[font.caption, { color: colors.textMuted, marginTop: -2 }]}
              maxFontSizeMultiplier={maxFontScale.tight}
            >
              to do
            </Text>
          </Animated.View>
        </View>
      </View>

      <View style={[styles.legend, { gap: spacing.md }]}>
        {rings.map((ring) => (
          <View key={ring.category}>
            <View style={styles.legendTitle}>
              <View style={[styles.dot, { backgroundColor: colors.category[ring.category] }]} />
              <Text
                style={[font.label, styles.legendText, { color: colors.text }]}
                maxFontSizeMultiplier={maxFontScale.tight}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {ring.label}
              </Text>
            </View>
            <Text
              style={[font.caption, { color: colors.textMuted, marginLeft: 16 }]}
              maxFontSizeMultiplier={maxFontScale.tight}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              <Text style={{ color: colors.text }}>{Math.round(ring.progress * 100)}%</Text>
              {` · ${ring.okCount} of ${ring.total} OK`}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 16,
    borderWidth: StyleSheet.hairlineWidth,
  },
  rings: { width: SIZE, height: SIZE },
  center: { ...StyleSheet.absoluteFill, pointerEvents: 'none', alignItems: 'center', justifyContent: 'center' },
  centerContent: { alignItems: 'center' },
  // Start the stroke at 12 o'clock.
  svg: { transform: [{ rotate: '-90deg' }] },
  legend: { flex: 1 },
  legendTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { flexShrink: 1 },
});
