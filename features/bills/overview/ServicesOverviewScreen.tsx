import { ScrollView, View } from 'react-native';
import { AppText } from '@/components/ui/Text';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { Touchable } from '@/components/ui/Pressable';
import { withAlpha } from '@/components/ui/Badge';
import { SERVICE_KINDS, SERVICE_META, transactionGlyph } from '@/constants/services';
import { styles } from './ServicesOverview.styles';
import { useServicesOverview } from './useServicesOverview';

export default function ServicesOverviewScreen() {
  const { theme, router, beneficiaries } = useServicesOverview();

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <AppText variant="titleLg">Pay</AppText>
          <AppText variant="body" tone="muted" style={styles.subtitle}>
            Airtime, data and household bills from your wallet.
          </AppText>
        </View>

        <View style={styles.grid}>
          {SERVICE_KINDS.map((kind) => {
            const meta = SERVICE_META[kind];
            const Icon = meta.icon;

            return (
              <Touchable
                key={kind}
                onPress={() => router.push(meta.route)}
                pressScale={0.97}
                accessibilityLabel={`${meta.label}. ${meta.blurb}`}
                style={[
                  styles.tile,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    borderRadius: theme.radius.xl,
                  },
                ]}
              >
                <View
                  style={[
                    styles.tileGlyph,
                    {
                      backgroundColor: withAlpha(meta.tint, theme.scheme === 'dark' ? 0.14 : 0.12),
                      borderRadius: theme.radius.md,
                    },
                  ]}
                >
                  <Icon size={22} strokeWidth={1.5} color={meta.tint} />
                </View>

                <View style={styles.tileBody}>
                  <AppText variant="titleXs">{meta.label}</AppText>
                  <AppText variant="captionLg" tone="muted" numberOfLines={2}>
                    {meta.blurb}
                  </AppText>
                </View>
              </Touchable>
            );
          })}

        </View>

        <View style={styles.recentHeader}>
          <AppText variant="title">Recent</AppText>
        </View>

        {beneficiaries.length === 0 ? (
          <View style={styles.gutter}>
            <EmptyState
              title="Nothing here yet"
              body="Numbers and meters you pay will show up here so you can repeat them in a tap."
              compact
            />
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.recentStrip}
          >
            {beneficiaries.map((entry) => {
              const Glyph = transactionGlyph(entry.type);
              return (
                <Touchable
                  key={`${entry.type}:${entry.beneficiary}`}
                  onPress={() => router.push('/wallet/transactions')}
                  pressScale={0.94}
                  accessibilityLabel={`Recent: ${entry.beneficiary}`}
                  style={styles.recentItem}
                >
                  <Avatar
                    size={52}
                    icon={({ size }) => (
                      <Glyph size={size} strokeWidth={1.5} color={theme.colors.textMuted} />
                    )}
                  />
                  <AppText variant="caption" tone="muted" numberOfLines={1} style={styles.recentLabel}>
                    {entry.beneficiary}
                  </AppText>
                </Touchable>
              );
            })}
          </ScrollView>
        )}
      </ScrollView>
    </Screen>
  );
}
