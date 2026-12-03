import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Search, X } from 'lucide-react-native';

import { Input } from '@/components/ui/Input';
import { CircleButton, GUTTER, Screen, ScreenHeader } from '@/components/ui/Screen';
import { TabPageHeader } from '@/components/ui/TabPageHeader';
import { AppText } from '@/components/ui/Text';
import { TransactionHistory } from '@/components/wallet/TransactionHistory';
import { spacing } from '@/constants/theme';
import { useMoneyRefreshOnFocus } from '@/hooks/useMoney';
import { useTheme } from '@/hooks/useTheme';
import type { TransactionQuery } from '@/types/domain';
import { ActivityFilterControl, type ActivityFilter } from './ActivityFilterControl';

const ACTIVITY_QUERIES: Record<ActivityFilter, Omit<TransactionQuery, 'cursor'>> = {
  all: {},
  topup: { type: 'DEPOSIT' },
  transfer: { type: 'WITHDRAWAL' },
  bills: { group: 'bills' },
  escrow: { group: 'escrow' },
  pending: { statusGroup: 'processing' },
  wallet: { group: 'wallet' },
};

export default function ActivityScreen({ standalone = false }: { standalone?: boolean }) {
  const theme = useTheme();
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [filter, setFilter] = useState<ActivityFilter>('all');
  useMoneyRefreshOnFocus();

  const toggleSearch = () => {
    if (searchOpen) setSearch('');
    setSearchOpen(!searchOpen);
  };
  const SearchIcon = searchOpen ? X : Search;
  const searchButton = (
    <CircleButton onPress={toggleSearch} accessibilityLabel={searchOpen ? 'Close search' : 'Open search'}>
      <SearchIcon size={18} strokeWidth={1.7} color={theme.colors.text} />
    </CircleButton>
  );

  return (
    <Screen>
      <View style={styles.content}>
        {standalone ? <ScreenHeader title="History" right={searchButton} /> : (
          <TabPageHeader title="History" right={searchButton} />
        )}
        {searchOpen ? (
          <Input value={search} onChangeText={setSearch} placeholder="Name or reference"
            autoFocus autoCapitalize="none" autoCorrect={false} accessibilityLabel="Search activity"
            leading={({ color, size }) => <Search size={size} color={color} strokeWidth={1.6} />}
            action={search ? { label: 'Clear', onPress: () => setSearch('') } : undefined}
            containerStyle={styles.search} />
        ) : null}
        <TransactionHistory key={filter} filters={ACTIVITY_QUERIES[filter]} search={search} rowVariant="history"
          header={(count) => (
            <View style={styles.listHeader}>
              <ActivityFilterControl value={filter} onChange={setFilter} />
              <AppText variant="titleXs" accessibilityRole="header" style={styles.listTitle}>
                {count ? `${count} ${count === 1 ? 'transaction' : 'transactions'}` : 'Transactions'}
              </AppText>
            </View>
          )}
          emptyTitle={search.trim() || filter !== 'all' ? 'No results' : 'No transactions yet'} emptyBody=""
          bottomInset={standalone ? 32 : undefined} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, alignSelf: 'center', width: '100%', maxWidth: 600 },
  search: { marginHorizontal: GUTTER, marginBottom: spacing.md },
  listHeader: { paddingTop: spacing.xs, gap: spacing.lg },
  listTitle: { marginHorizontal: GUTTER },
});
