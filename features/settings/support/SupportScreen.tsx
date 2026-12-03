import { View } from 'react-native';
import { Copy, Mail } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { KeyboardScroll, Screen, ScreenHeader } from '@/components/ui/Screen';
import { Touchable } from '@/components/ui/Pressable';
import { styles } from './Support.styles';
import { useSupport } from './useSupport';

export default function SupportScreen() {
  const {
    theme,
    lastRequestId,
    message,
    setMessage,
    copyRequestId,
    send,
  } = useSupport();

  return (
    <Screen>
      <ScreenHeader title="Support" />

      <KeyboardScroll
        contentContainerStyle={styles.content}
        bottomInset={48}
      >
        <AppText variant="body" tone="muted">
          Describe what happened. Include a receipt reference if you have one.
        </AppText>

        {lastRequestId ? (
          <Touchable
            onPress={() => void copyRequestId()}
            pressScale={0.99}
            accessibilityLabel={`Copy the last reference ${lastRequestId}`}
            style={[
              styles.reference,
              {
                backgroundColor: theme.colors.surfaceAlt,
                borderRadius: theme.radius.lg,
              },
            ]}
          >
            <View style={styles.referenceBody}>
              <AppText variant="caption" tone="muted" uppercase>
                Last reference
              </AppText>
              <AppText variant="label" numeric numberOfLines={1}>
                {lastRequestId}
              </AppText>
            </View>
            <Copy size={16} strokeWidth={1.5} color={theme.colors.textMuted} />
          </Touchable>
        ) : null}

        <Input
          label="What happened?"
          value={message}
          onChangeText={setMessage}
          placeholder="Describe it in your own words"
          multiline
          numberOfLines={6}
          maxLength={2000}
          containerStyle={styles.field}
        />

        <Button
          label="Save request"
          size="lg"
          fullWidth
          onPress={() => void send()}
          disabled={message.trim().length < 5}
          icon={({ color, size }) => <Mail size={size} strokeWidth={1.5} color={color} />}
        />

        <AppText variant="captionLg" tone="muted" style={styles.note}>
          Your request and its reference are saved on this device.
        </AppText>
      </KeyboardScroll>
    </Screen>
  );
}
