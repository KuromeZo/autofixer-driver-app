import {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetView,
  useBottomSheetSpringConfigs,
} from '@gorhom/bottom-sheet';
import { type Ref, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { BackHandler, Image, StyleSheet, Text } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CostChart } from '@/components/CostChart';
import { costHistory, tips } from '@/data';
import { pickTip } from '@/logic/tips';
import { useTheme } from '@/theme';
import type { Tip } from '@/types';
import { haptics } from '@/utils/haptics';

const carImage = require('../../assets/images/car.jpg');

/** Delay between the sheet's elements coming in. */
const STAGGER_MS = 80;

export interface MechanicSheetHandle {
  open: () => void;
}

/** "Ask AI mechanic" drawer: a new tip every time, the car photo and recent costs. */
export function MechanicSheet({ ref }: { ref: Ref<MechanicSheetHandle> }) {
  const { colors, font, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const modalRef = useRef<BottomSheetModal>(null);
  const [tip, setTip] = useState<Tip | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  // Slightly underdamped: a visible but calm overshoot on open.
  const springConfig = useBottomSheetSpringConfigs({ damping: 20, stiffness: 190, mass: 1 });

  useImperativeHandle(
    ref,
    () => ({
      open: () => {
        setTip((previous) => pickTip(tips, previous?.id ?? null));
        haptics.open();
        modalRef.current?.present();
      },
    }),
    [],
  );

  // Android back button closes the sheet instead of leaving the app.
  useEffect(() => {
    if (!isOpen) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      modalRef.current?.dismiss();
      return true;
    });
    return () => subscription.remove();
  }, [isOpen]);

  // Fires as soon as closing starts: swipe down, backdrop tap or back button.
  const handleAnimate = useCallback((fromIndex: number, toIndex: number) => {
    if (fromIndex >= 0 && toIndex === -1) haptics.close();
  }, []);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} opacity={0.5} pressBehavior="close" />
    ),
    [],
  );

  return (
    <BottomSheetModal
      ref={modalRef}
      enablePanDownToClose
      animationConfigs={springConfig}
      backdropComponent={renderBackdrop}
      onAnimate={handleAnimate}
      onChange={(index) => setIsOpen(index >= 0)}
      onDismiss={() => setIsOpen(false)}
      backgroundStyle={{ backgroundColor: colors.surface, borderRadius: radius.lg + 4 }}
      handleIndicatorStyle={{ backgroundColor: colors.border, width: 40 }}
      accessibilityLabel="AI mechanic"
    >
      <BottomSheetView style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: insets.bottom + spacing.xl, gap: spacing.lg }}>
        {tip && (
          <>
            <Animated.View entering={FadeInDown.delay(STAGGER_MS).springify().dampingRatio(0.8)} style={{ gap: spacing.xs }}>
              <Text style={[font.label, { color: colors.primary }]}>✦ AI mechanic tip</Text>
              <Text style={[font.heading, { color: colors.text }]}>{tip.title}</Text>
              <Text style={[font.body, styles.tipText, { color: colors.textMuted }]}>{tip.text}</Text>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(STAGGER_MS * 2).springify().dampingRatio(0.8)}>
              <Image
                source={carImage}
                style={[styles.image, { borderRadius: radius.md, backgroundColor: colors.surfaceMuted }]}
                resizeMode="cover"
                accessibilityLabel="Your car"
              />
            </Animated.View>

            <Animated.View
              entering={FadeInDown.delay(STAGGER_MS * 3).springify().dampingRatio(0.8)}
              style={{ backgroundColor: colors.background, borderRadius: radius.md, padding: spacing.lg }}
            >
              <CostChart title="Maintenance costs" history={costHistory} delay={STAGGER_MS * 3 + 150} />
            </Animated.View>
          </>
        )}
      </BottomSheetView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  tipText: { lineHeight: 21 },
  image: { width: '100%', height: 150 },
});
