import { View } from 'react-native';
import { Controller } from 'react-hook-form';
import { Check, Lock } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Divider } from '@/components/ui/Card';
import { DateField } from '@/components/ui/DateField';
import { ErrorState } from '@/components/ui/ErrorState';
import { Input } from '@/components/ui/Input';
import { KeyboardScroll, Screen, ScreenHeader } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import { Touchable } from '@/components/ui/Pressable';
import { Avatar } from '@/components/ui/Avatar';
import { TierBadge } from '@/components/shared/TierBadge';
import { yearsAgo } from '@/utils/date';
import { styles } from './ProfileSettings.styles';
import { useProfileSettings } from './useProfileSettings';

export default function ProfileSettingsScreen() {
  const {
    theme,
    savedOnce,
    profile,
    control,
    handleSubmit,
    save,
    onSubmit,
    readOnlyRows,
  } = useProfileSettings();

  return (
    <Screen>
      <ScreenHeader title="Personal details" />

      <KeyboardScroll
        contentContainerStyle={styles.content}
        bottomInset={48}
      >
        <View style={styles.identity}>
          <Avatar
            size={52}
            firstName={profile.data?.firstName}
            lastName={profile.data?.lastName}
          />
          <View style={styles.identityBody}>
            <AppText variant="title" numberOfLines={1}>
              {profile.data ? `${profile.data.firstName} ${profile.data.lastName}` : '—'}
            </AppText>
            <TierBadge style={styles.identityTier} />
          </View>
        </View>

        {profile.isLoading ? (
          <Skeleton height={220} radius={theme.radius.xl} />
        ) : profile.isError ? (
          <ErrorState error={profile.error} onRetry={() => void profile.refetch()} />
        ) : (
          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.colors.surface,
                borderRadius: theme.radius.xl,
                borderColor: theme.colors.border,
              },
            ]}
          >
            {readOnlyRows.map((row, index) => (
              <View key={row.label}>
                {index > 0 ? <Divider /> : null}
                <View style={styles.row}>
                  <AppText variant="label" tone="muted">
                    {row.label}
                  </AppText>
                  <View style={styles.rowValue}>
                    <AppText variant="bodyMedium" numberOfLines={1}>
                      {row.value}
                    </AppText>
                    {row.verified === false ? (
                      <Badge label="Unverified" tone="warning" />
                    ) : null}
                  </View>
                </View>
                {row.verified === false && row.onVerify ? (
                  <Touchable
                    onPress={row.onVerify}
                    pressScale={0.97}
                    accessibilityLabel={`Verify ${row.label.toLowerCase()}`}
                    style={styles.verifyLink}
                  >
                    <AppText variant="label" tone="accent">
                      Verify now
                    </AppText>
                  </Touchable>
                ) : null}
              </View>
            ))}
          </View>
        )}

        <AppText variant="captionLg" tone="muted" style={styles.note}>
          To change your name, email or phone, contact support — they cannot be edited
          here.
        </AppText>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Lock size={16} strokeWidth={1.5} color={theme.colors.textMuted} />
            <AppText variant="title">Date of birth and address</AppText>
          </View>

          <AppText variant="body" tone="muted" style={styles.sectionBody}>
            Your date of birth and address are saved on this device.
          </AppText>

          {savedOnce ? (
            <View style={styles.savedRow}>
              <Check size={15} strokeWidth={2} color={theme.colors.accent} />
              <AppText variant="label" tone="accent">
                Saved
              </AppText>
            </View>
          ) : null}

          <Controller
            control={control}
            name="dateOfBirth"
            render={({ field, fieldState }) => (
              <DateField
                label="Date of birth"
                value={field.value || undefined}
                onChange={field.onChange}
                minimumDate={yearsAgo(100)}
                maximumDate={new Date()}
                error={fieldState.error?.message}
                containerStyle={styles.field}
              />
            )}
          />

          <Controller
            control={control}
            name="address"
            render={({ field, fieldState }) => (
              <Input
                label="Address"
                value={field.value ?? ''}
                onChangeText={field.onChange}
                placeholder="Street, city, state"
                multiline
                maxLength={500}
                error={fieldState.error?.message}
                containerStyle={styles.field}
              />
            )}
          />

          <Button
            label="Save"
            fullWidth
            size="lg"
            onPress={handleSubmit(onSubmit)}
            loading={save.isPending}
            style={styles.save}
          />

        </View>
      </KeyboardScroll>
    </Screen>
  );
}
