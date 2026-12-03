import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { ChevronRight, Search } from 'lucide-react-native';

import { AppText } from '@/components/ui/Text';
import { Avatar } from '@/components/ui/Avatar';
import { Skeleton } from '@/components/ui/Skeleton';
import { Touchable } from '@/components/ui/Pressable';
import { bankLogoFor } from '@/constants/banks';
import { useTheme } from '@/hooks/useTheme';
import type { BankGuess } from '@/hooks/useBankGuess';
import { titleCaseName } from '@/utils/mask';

export interface BankMatchesProps {
  matches: BankGuess[];
  searching: boolean;
  onSelect: (match: BankGuess) => void;
  onOpenPicker: () => void;
}

function BankMatchesImpl({ matches, searching, onSelect, onOpenPicker }: BankMatchesProps) {
  const theme = useTheme();

  return (
    <View>
      <AppText variant="label" tone="muted" style={styles.heading}>
        {searching ? 'Checking banks…' : matches.length === 1 ? 'Account found' : 'Select the account'}
      </AppText>

      <View
        style={[
          styles.group,
          { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.lg },
        ]}
      >
        {searching && matches.length === 0
          ? [0, 1].map((row) => (
              <View key={row} style={styles.row}>
                <Skeleton width={34} height={34} radius={17} />
                <View style={styles.rowText}>
                  <Skeleton width="55%" height={13} />
                  <Skeleton width="35%" height={11} style={styles.skeletonLine} />
                </View>
              </View>
            ))
          : matches.map((match, index) => (
              <Touchable
                key={match.bank.code}
                onPress={() => onSelect(match)}
                haptic="selection"
                pressScale={0.99}
                accessibilityRole="button"
                accessibilityLabel={`${titleCaseName(match.accountName)} at ${match.bank.name}`}
                style={[
                  styles.row,
                  index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.border },
                ]}
              >
                <Avatar
                  size={34}
                  source={bankLogoFor(match.bank.code, match.bank.name)}
                  name={match.bank.name}
                />
                <View style={styles.rowText}>
                  <AppText variant="body" numberOfLines={1}>
                    {titleCaseName(match.accountName)}
                  </AppText>
                  <AppText variant="caption" tone="muted" numberOfLines={1}>
                    {match.bank.name}
                  </AppText>
                </View>
                <ChevronRight size={18} strokeWidth={1.5} color={theme.colors.textMuted} />
              </Touchable>
            ))}
      </View>

      <Touchable
        onPress={onOpenPicker}
        pressScale={0.99}
        accessibilityRole="button"
        accessibilityLabel="Select the bank"
        style={styles.other}
      >
        <Search size={15} strokeWidth={1.5} color={theme.colors.accent} />
        <AppText variant="captionLg" tone="accent">
          {matches.length > 0 ? 'Select another bank' : 'Select a bank'}
        </AppText>
      </Touchable>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: {
    marginBottom: 8,
  },
  group: {
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 62,
    paddingHorizontal: 14,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  skeletonLine: {
    marginTop: 4,
  },
  other: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    marginTop: 12,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
});

export const BankMatches = memo(BankMatchesImpl);
