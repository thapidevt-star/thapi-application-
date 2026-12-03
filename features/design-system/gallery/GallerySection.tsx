import { View } from 'react-native';
import { AppText } from '@/components/ui/Text';

import { styles } from './KitchenSink.styles';

export function GallerySection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="caption" tone="muted" uppercase style={styles.sectionTitle}>
        {title}
      </AppText>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}
