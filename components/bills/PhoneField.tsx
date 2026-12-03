import { memo, useCallback } from 'react';
import * as Contacts from 'expo-contacts/legacy';
import { Phone } from 'lucide-react-native';

import { Input } from '@/components/ui/Input';
import { useToast } from '@/store/ui';
import { formatPhoneInput } from '@/utils/validate';

export interface PhoneFieldProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  hint?: string;
  error?: string;
}

function PhoneFieldImpl({
  value,
  onChange,
  label = 'Phone number',
  hint,
  error,
}: PhoneFieldProps) {
  const toast = useToast();

  const pickContact = useCallback(async () => {
    const { status } = await Contacts.requestPermissionsAsync();
    if (status !== Contacts.PermissionStatus.GRANTED) {
      toast.show({
        tone: 'warning',
        message: 'Thapi needs access to contacts to pick a number. Type it instead.',
      });
      return;
    }

    const contact = await Contacts.presentContactPickerAsync();
    const number = contact?.phoneNumbers?.[0]?.number;
    if (!number) return;

    const digits = number.replace(/\D/g, '');
    const local = digits.startsWith('234')
      ? `0${digits.slice(3)}`
      : digits.startsWith('00234')
        ? `0${digits.slice(5)}`
        : digits;

    onChange(formatPhoneInput(local));
  }, [onChange, toast]);

  return (
    <Input
      label={label}
      value={value}
      onChangeText={(text) => onChange(formatPhoneInput(text))}
      hint={hint}
      error={error}
      keyboardType="phone-pad"
      placeholder="0801 234 5678"
      maxLength={13}
      leading={({ color, size }) => <Phone size={size} strokeWidth={1.5} color={color} />}
      action={{ label: 'Contacts', onPress: () => void pickContact() }}
    />
  );
}

export const PhoneField = memo(PhoneFieldImpl);
