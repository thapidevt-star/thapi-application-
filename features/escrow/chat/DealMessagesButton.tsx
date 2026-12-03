import { useRouter } from 'expo-router';
import { MessageSquareText } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Touchable } from '@/components/ui/Pressable';
import { AppText } from '@/components/ui/Text';
import { useTheme } from '@/hooks/useTheme';
import { dealChatHref } from '../escrowPresentation';
import { useDealChatQuery } from './useDealChat';

export function DealMessagesButton({ dealId }: { dealId: string }) {
  const theme = useTheme();
  const router = useRouter();
  const { data } = useDealChatQuery(dealId);
  const unread = data?.unread ?? 0;
  const teal = theme.scheme === 'dark' ? theme.colors.accent : theme.colors.accentDeep;
  const badgeFill = theme.scheme === 'dark' ? theme.colors.accent : theme.hero.walletBg;

  return (
    <Touchable
      accessibilityLabel={unread ? `Messages, ${unread} unread` : 'Messages'}
      hitSlop={2}
      onPress={() => router.push(dealChatHref(dealId))}
      style={[styles.button, { backgroundColor: theme.colors.surfaceAlt }]}
    >
      <MessageSquareText size={22} color={teal} strokeWidth={1.9} />
      {unread ? (
        <View style={[styles.badge, { backgroundColor: badgeFill, borderColor: theme.colors.bg }]}>
          <AppText variant="caption" tone="onAccent" numeric maxFontSizeMultiplier={1}>
            {unread > 99 ? '99+' : unread}
          </AppText>
        </View>
      ) : null}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  button: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  badge: {
    position: 'absolute', top: -3, right: -3, minWidth: 20, minHeight: 20,
    paddingHorizontal: 3, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center',
  },
});
