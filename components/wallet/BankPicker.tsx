import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { Check, Search } from 'lucide-react-native';

import { AppText } from '@/components/ui/Text';
import { Avatar } from '@/components/ui/Avatar';
import { ErrorState } from '@/components/ui/ErrorState';
import { Input } from '@/components/ui/Input';
import { Sheet } from '@/components/ui/Sheet';
import { Touchable } from '@/components/ui/Pressable';
import { useTheme } from '@/hooks/useTheme';
import { bankLogoFor } from '@/constants/banks';
import type { Bank } from '@/types/domain';

export interface BankPickerProps {
  open: boolean;
  onClose: () => void;
  banks: Bank[];
  selectedCode: string | null;
  onSelect: (bank: Bank) => void;
  loading?: boolean;
  error?: unknown;
  onRetry?: () => void;
}

export function BankPicker({
  open,
  onClose,
  banks,
  selectedCode,
  onSelect,
  loading = false,
  error,
  onRetry,
}: BankPickerProps) {
  const theme = useTheme();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return banks;
    return banks.filter((bank) => bank.name.toLowerCase().includes(term));
  }, [banks, search]);

  return (
    <Sheet open={open} onClose={onClose} title="Choose a bank" snapPoints={['82%']} fill>
      <View style={styles.searchWrap}>
        <Input
          value={search}
          onChangeText={setSearch}
          placeholder="Search banks"
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel="Search banks"
          leading={({ color, size }) => <Search size={size} strokeWidth={1.5} color={color} />}
        />
      </View>

      {error ? (
        <ErrorState error={error} onRetry={onRetry} title="Could not load the bank list" compact />
      ) : (
        <BottomSheetFlatList
          style={styles.list}
          data={filtered}
          keyExtractor={(bank) => bank.code}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <AppText variant="body" tone="muted" style={styles.empty}>
              {loading
                ? 'Loading banks…'
                : search
                  ? `No bank matches “${search}”.`
                  : 'No banks came back. Close this and try again.'}
            </AppText>
          }
          getItemLayout={(_, index) => ({ length: ROW_HEIGHT, offset: ROW_HEIGHT * index, index })}
          renderItem={({ item }) => {
            const active = item.code === selectedCode;
            return (
              <Touchable
                onPress={() => {
                  onSelect(item);
                  onClose();
                }}
                haptic="selection"
                pressScale={0.99}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                accessibilityLabel={item.name}
                style={[
                  styles.row,
                  {
                    backgroundColor: active ? theme.colors.surfaceAlt : 'transparent',
                    borderRadius: theme.radius.md,
                  },
                ]}
              >
                <Avatar size={34} source={bankLogoFor(item.code, item.name)} name={item.name} />
                <AppText variant="body" numberOfLines={1} style={styles.rowLabel}>
                  {item.name}
                </AppText>
                {active ? <Check size={18} strokeWidth={2} color={theme.colors.accent} /> : null}
              </Touchable>
            );
          }}
        />
      )}
    </Sheet>
  );
}

const ROW_HEIGHT = 64;

const styles = StyleSheet.create({
  searchWrap: {
    marginBottom: 12,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 24,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    height: ROW_HEIGHT,
    paddingHorizontal: 14,
  },
  rowLabel: {
    flexShrink: 1,
  },
  empty: {
    paddingVertical: 24,
    paddingHorizontal: 4,
  },
});
