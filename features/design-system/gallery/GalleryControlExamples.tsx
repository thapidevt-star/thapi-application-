import { View } from 'react-native';
import { Phone, Search, Wifi } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { AmountInput } from '@/components/ui/AmountInput';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, Divider } from '@/components/ui/Card';
import { Chip, Segmented } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { styles } from './KitchenSink.styles';
import { GallerySection } from './GallerySection';
import type { Theme } from '@/constants/theme';
import type { useToast } from '@/store/ui';

type GalleryControlExamplesProps = {
  theme: Theme;
  toast: ReturnType<typeof useToast>;
  text: string;
  setText: (value: string) => void;
  amount: number | null;
  setAmount: (value: number | null) => void;
  chip: '1w' | '1m' | '6m';
  setChip: (value: '1w' | '1m' | '6m') => void;
};

export function GalleryControlExamples({
  amount,
  chip,
  setAmount,
  setChip,
  setText,
  text,
  theme,
  toast,
}: GalleryControlExamplesProps) {
  return (
    <>
      <GallerySection title="Buttons">
        <View style={styles.row}>
          <Button label="Primary" onPress={() => toast.show({ message: 'Primary tapped.' })} />
          <Button label="Ghost" variant="ghost" onPress={() => {}} />
        </View>
        <View style={styles.row}>
          <Button label="Surface" variant="surface" onPress={() => {}} />
          <Button label="Danger" variant="danger" onPress={() => {}} />
          <Button label="Plain" variant="plain" onPress={() => {}} />
        </View>
        <View style={styles.row}>
          <Button label="Small" size="sm" onPress={() => {}} />
          <Button label="Loading" loading onPress={() => {}} />
          <Button label="Disabled" disabled onPress={() => {}} />
        </View>
        <Button
          label="With an icon"
          fullWidth
          size="lg"
          icon={({ color, size }) => <Phone size={size} strokeWidth={1.5} color={color} />}
          onPress={() => {}}
        />
      </GallerySection>

      <GallerySection title="Chips and badges">
        <Segmented
          options={[
            { value: '1w' as const, label: '1w' },
            { value: '1m' as const, label: '1m' },
            { value: '6m' as const, label: '6m' },
          ]}
          value={chip}
          onChange={setChip}
        />
        <View style={styles.row}>
          <Chip label="Inactive" onPress={() => {}} />
          <Chip label="Active" active onPress={() => {}} />
          <Chip
            label="With icon"
            onPress={() => {}}
            icon={({ color, size }) => <Wifi size={size} strokeWidth={1.5} color={color} />}
          />
        </View>
        <View style={styles.row}>
          <Badge label="Neutral" />
          <Badge label="Accent" tone="accent" />
          <Badge label="Pending" tone="warning" dot />
          <Badge label="Danger" tone="danger" />
        </View>
      </GallerySection>

      <GallerySection title="Avatars">
        <View style={styles.row}>
          <Avatar size={56} firstName="Ada" lastName="Okonkwo" />
          <Avatar size={48} name="Ikeja Electric" />
          <Avatar
            size={44}
            tone="accent"
            icon={({ color, size }) => <Search size={size} strokeWidth={1.5} color={color} />}
          />
        </View>
      </GallerySection>

      <GallerySection title="Inputs">
        <Input
          label="Text"
          value={text}
          onChangeText={setText}
          placeholder="Type something"
          hint="A hint sits under the field."
          leading={({ color, size }) => <Search size={size} strokeWidth={1.5} color={color} />}
          action={{ label: 'Clear', onPress: () => setText('') }}
        />
        <Input
          label="With an error"
          value=""
          onChangeText={() => {}}
          placeholder="Something wrong"
          error="That is not a Nigerian mobile number."
        />
        <AmountInput
          label="Amount"
          value={amount}
          onChange={setAmount}
          currency="NGN"
          presets={[10_000, 50_000, 100_000]}
          max={500_000}
        />
      </GallerySection>

      <GallerySection title="Cards and surfaces">
        <Card>
          <AppText variant="title">A surface card</AppText>
          <AppText variant="body" tone="muted" style={styles.gap}>
            28pt radius, 20pt padding, hairline border. No shadow.
          </AppText>
          <Divider spacing={16} />
          <Card tone="alt" padding={16} radius={theme.radius.lg}>
            <AppText variant="label">An inner panel on surfaceAlt.</AppText>
          </Card>
        </Card>
      </GallerySection>
    </>
  );
}
