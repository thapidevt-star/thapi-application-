import { ScrollView, StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { GUTTER, Screen, ScreenHeader } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/Text';
import { escrowCopy } from '@/constants/escrowCopy';

const TOPICS = [
  { title: 'Wallet and payments', body: 'Review the amount, recipient and fees before you confirm a payment. Your activity keeps a record of the outcome.' },
  { title: `${escrowCopy.brandName} terms`, body: 'Review the price, deadline and delivery requirements together. Protected funds are unavailable to spend until settlement.' },
  { title: 'Disputes', body: 'Report issues from the deal. Keep the terms, delivery evidence and messages together so both parties can follow the case.' },
  { title: 'Privacy', body: 'We use verification details to establish your identity. Keep your account, PIN and verification codes private.' },
] as const;

export default function LegalScreen() {
  return (
    <Screen>
      <ScreenHeader title="Terms & privacy" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {TOPICS.map(({ title, body }) => (
          <Card key={title} padding={16}>
            <View style={styles.copy}>
              <AppText variant="title">{title}</AppText>
              <AppText variant="body" tone="muted">{body}</AppText>
            </View>
          </Card>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: GUTTER, paddingTop: 12, paddingBottom: 40, gap: 12 },
  copy: { gap: 6 },
});
