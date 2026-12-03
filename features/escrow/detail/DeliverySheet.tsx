import { useState } from 'react';
import { View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Paperclip } from 'lucide-react-native';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Sheet } from '@/components/ui/Sheet';
import { AppText } from '@/components/ui/Text';
import { layout } from '../escrowLayout';

interface DeliverySheetProps {
  open: boolean;
  busy: boolean;
  onClose: () => void;
  onSubmit: (note: string, file?: string) => void;
}

export function DeliverySheet({ open, busy, onClose, onSubmit }: DeliverySheetProps) {
  const [note, setNote] = useState('');
  const [file, setFile] = useState<string>();
  const [pickerError, setPickerError] = useState(false);

  const attach = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] });
      if (!result.canceled) setFile(result.assets[0]?.fileName ?? 'Delivery photo');
    } catch {
      setPickerError(true);
    }
  };

  return (
    <Sheet
      open={open} onClose={onClose} title="Submit delivery"
      subtitle="Tell the buyer how to check what you delivered."
      footer={<Button label="Submit delivery" fullWidth size="lg" loading={busy} disabled={!note.trim()} onPress={() => onSubmit(note.trim(), file)} />}
    >
      <View style={layout.section}>
        <Input label="Delivery note" value={note} onChangeText={setNote} multiline maxLength={500} />
        <Button label={file ?? 'Attach a photo'} variant="surface" onPress={() => void attach()}
          icon={({ color, size }) => <Paperclip color={color} size={size} />} />
        {pickerError ? <AppText variant="captionLg" tone="danger">Could not open photos. You can still submit a note.</AppText> : null}
      </View>
    </Sheet>
  );
}
