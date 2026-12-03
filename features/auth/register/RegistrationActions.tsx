import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { styles } from './Register.styles';

interface RegistrationActionsProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  onRead: () => void;
  onSubmit: () => void;
  loading: boolean;
}

export function RegistrationActions({ checked, onChange, onRead, onSubmit, loading }: RegistrationActionsProps) {
  return (
    <>
      <Checkbox checked={checked} onChange={onChange} label="I agree to the terms and privacy notice."
        accessibilityLabel="I agree to the terms and privacy notice" />
      <Button label="Read terms & privacy" variant="plain" size="sm" onPress={onRead} />
      <Button label="Create account" size="lg" fullWidth onPress={onSubmit} disabled={!checked}
        loading={loading} style={styles.submit} />
    </>
  );
}
