import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';

import { withAlpha } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Touchable } from '@/components/ui/Pressable';
import { AppText } from '@/components/ui/Text';
import { SERVICE_META } from '@/constants/services';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const SHORTCUT_ROWS = [
  [
    {
      ...SERVICE_META.AIRTIME,
      iconColors: { light: '#6E4CA2', dark: '#BD9FF3' },
      lightTint: '#F0E2F6',
    },
    {
      ...SERVICE_META.DATA,
      iconColors: { light: '#276E9D', dark: '#80C8F5' },
      lightTint: '#CDEBFA',
    },
  ],
  [
    {
      ...SERVICE_META.ELECTRICITY,
      iconColors: { light: '#89591A', dark: '#F0BA65' },
      lightTint: '#FAE9C4',
    },
    {
      ...SERVICE_META.CABLE,
      iconColors: { light: '#0A7364', dark: '#57DCC9' },
      lightTint: '#D8F0E7',
    },
  ],
] as const;

type Shortcut = (typeof SHORTCUT_ROWS)[number][number];

function HomeBillCard({ shortcut, onPress }: { shortcut: Shortcut; onPress: () => void }) {
  const theme = useTheme();
  const { label, icon: Icon, iconColors, lightTint } = shortcut;
  const iconColor = iconColors[theme.scheme];
  const iconTint = theme.scheme === 'dark' ? withAlpha(iconColor, 0.14) : lightTint;

  return (
    <Card
      onPress={onPress}
      accessibilityLabel={label}
      padding={9}
      radius={theme.radius.md}
      style={styles.item}
    >
      <View style={[styles.glyph, { backgroundColor: iconTint }]}>
        <Icon size={17} strokeWidth={1.7} color={iconColor} />
      </View>
      <AppText variant="label" style={styles.label}>{label}</AppText>
      <ChevronRight size={12} strokeWidth={1.8} color={theme.colors.textMuted} />
    </Card>
  );
}

export const HomeServices = memo(function HomeServices({ singleRow = false }: { singleRow?: boolean }) {
  const theme = useTheme();
  const router = useRouter();
  const linkColor = theme.scheme === 'light' ? '#09695D' : theme.colors.accent;

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <AppText variant="title" accessibilityRole="header" style={styles.heading}>Bills &amp; payments</AppText>
        <Link href="/(tabs)/pay" asChild>
          <Touchable accessibilityRole="link" accessibilityLabel="See all bills and payments" hitSlop={7} style={styles.seeAll}>
            <AppText variant="captionLg" style={{ color: linkColor }}>See all</AppText>
            <ChevronRight size={14} strokeWidth={1.8} color={linkColor} />
          </Touchable>
        </Link>
      </View>
      <View style={[styles.shortcutRows, singleRow && styles.row]}>
        {SHORTCUT_ROWS.map((row) => (
          <View key={row[0].route} style={[styles.row, singleRow && styles.rowFill]}>
            {row.map((shortcut) => (
              <HomeBillCard key={shortcut.route} shortcut={shortcut} onPress={() => router.push(shortcut.route)} />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  heading: { flexShrink: 1 },
  seeAll: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingVertical: spacing.xs },
  shortcutRows: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  rowFill: { flex: 1, minWidth: 0 },
  item: {
    flex: 1,
    minWidth: 0,
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  glyph: { width: 32, height: 32, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  label: { flex: 1, minWidth: 0 },
});
