import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTheme } from '@/hooks/useTheme';
import { mockAccount } from '@/lib/mock/account';
import { AppError } from '@/lib/errors';
import { STALE } from '@/lib/query/client';
import { queryKeys } from '@/lib/query/keys';
import { useToast } from '@/store/ui';
import { profileDetailsSchema } from '@/utils/validate';

type DetailsForm = { dateOfBirth?: string; address?: string };

export function useProfileSettings() {
  const theme = useTheme();
  const router = useRouter();
  const toast = useToast();
  const [savedOnce, setSavedOnce] = useState(false);

  const profile = useQuery({
    queryKey: queryKeys.me.profile,
    queryFn: mockAccount.profile,
    staleTime: STALE.fiveMinutes,
  });

  const { control, handleSubmit } = useForm<DetailsForm>({
    resolver: zodResolver(profileDetailsSchema),
    defaultValues: { dateOfBirth: '', address: '' },
    values: {
      dateOfBirth: profile.data?.dateOfBirth ?? '',
      address: profile.data?.address ?? '',
    },
  });

  const save = useMutation({
    mutationFn: (values: DetailsForm) =>
      mockAccount.updateProfile({
        dateOfBirth: values.dateOfBirth?.trim() || undefined,
        address: values.address?.trim() || undefined,
      }),
    onSuccess: () => {
      setSavedOnce(true);
      void profile.refetch();
      toast.show({ tone: 'success', message: 'Saved.' });
    },
    onError: (error: unknown) =>
      toast.show({
        tone: 'danger',
        message: error instanceof AppError ? error.message : 'Could not save that.',
      }),
  });

  const onSubmit = useCallback((values: DetailsForm) => save.mutate(values), [save]);

  const readOnlyRows: {
    label: string;
    value: string;
    verified?: boolean;
    onVerify?: () => void;
  }[] = profile.data
    ? [
        { label: 'First name', value: profile.data.firstName },
        { label: 'Last name', value: profile.data.lastName },
        {
          label: 'Email',
          value: profile.data.email,
          verified: profile.data.emailVerified,
          onVerify: () => router.push('/verify-email'),
        },
        { label: 'Phone', value: profile.data.phone, verified: profile.data.phoneVerified },
      ]
    : [];

  return {
    theme,
    savedOnce,
    profile,
    control,
    handleSubmit,
    save,
    onSubmit,
    readOnlyRows,
  };
}
