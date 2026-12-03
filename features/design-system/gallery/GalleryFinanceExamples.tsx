import { View } from 'react-native';
import { BalanceCard } from '@/components/home/BalanceCard';
import { LimitRing } from '@/components/shared/LimitRing';
import { money } from '@/utils/money';
import { styles } from './KitchenSink.styles';
import { GallerySection } from './GallerySection';

export function GalleryFinanceExamples() {
  return (
    <>
      <GallerySection title="Hero balance card">
        <BalanceCard
          available={money(1_425_468, 'NGN')}
          held={money(240_000, 'NGN')}
          onAddMoney={() => {}}
          onTransfer={() => {}}
        />
      </GallerySection>

      <GallerySection title="Limit rings">
        <View style={styles.row}>
          <LimitRing label="Today" spent={120_000} remaining={380_000} />
          <LimitRing label="This month" spent={4_200_000} remaining={null} />
        </View>
      </GallerySection>
    </>
  );
}
