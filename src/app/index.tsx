import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

export default function HomeScreen() {
  const theme = useTheme();
  const { colors, spacing, radius, font } = theme;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={{ padding: spacing.lg, gap: spacing.md }}>
        <Text style={[font.title, { color: colors.text }]}>Home</Text>
        <View
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: StyleSheet.hairlineWidth,
            borderRadius: radius.md,
            padding: spacing.lg,
          }}
        >
          <Text style={[font.body, { color: colors.textMuted }]}>
            {theme.dark ? 'Dark' : 'Light'} theme from system
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
