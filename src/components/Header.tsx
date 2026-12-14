import { StyleSheet, Text, View } from 'react-native';

import { formatNumber } from '@/logic/format';
import { greeting } from '@/logic/greeting';
import { useTheme } from '@/theme';
import type { Vehicle } from '@/types';

export function Header({ vehicle }: { vehicle: Vehicle }) {
  const { colors, font, spacing, radius } = useTheme();

  return (
    <View style={styles.row}>
      <View style={styles.titles}>
        <Text style={[font.title, { color: colors.text }]}>{greeting(new Date().getHours())}</Text>
        <Text style={[font.body, { color: colors.textMuted, marginTop: spacing.xs }]} numberOfLines={1}>
          {vehicle.make} {vehicle.model} {vehicle.engine} · {vehicle.year}
        </Text>
      </View>
      <View
        style={[styles.chip, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.pill }]}
        accessibilityLabel={`Mileage ${formatNumber(vehicle.mileageKm)} kilometres`}
      >
        <Text style={[font.label, { color: colors.text }]}>{formatNumber(vehicle.mileageKm)} km</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  titles: { flex: 1 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderWidth: StyleSheet.hairlineWidth, marginTop: 4 },
});
