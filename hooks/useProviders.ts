import { useCallback, useMemo } from 'react';

import { billerLogoFor, billerRank, matchBiller } from '@/constants/billers';
import { useToast } from '@/store/ui';
import { useBillServices } from './useBills';
import type { BillService, ServiceKind } from '@/types/domain';

export interface Provider {
  id: string;
  code?: string;
  name: string;
  short: string;
  logo?: number;
  maintenanceMessage: string | null;
  requiresBeneficiaryValidation: boolean;
  supportsQuantity: boolean;
}

const NO_SERVICES: BillService[] = [];

export function useProviders(kind: ServiceKind) {
  const query = useBillServices(kind);
  const toast = useToast();

  const services = query.data ?? NO_SERVICES;

  const providers = useMemo<Provider[]>(() => {
    return services
      .map((service) => {
        const biller = matchBiller(kind, service.code, service.name);
        return {
          service,
          biller,
          rank: billerRank(kind, biller),
        };
      })
      .sort((a, b) => a.rank - b.rank)
      .map(({ service, biller }) => ({
        id: service.id,
        code: service.code,
        name: biller?.name ?? service.name,
        short: biller?.short ?? service.name,
        logo: biller?.logo ?? billerLogoFor(service.code, service.name),
        maintenanceMessage: service.maintenanceMessage ?? null,
        requiresBeneficiaryValidation: service.requiresBeneficiaryValidation,
        supportsQuantity: service.supportsQuantity ?? false,
      }));
  }, [kind, services]);

  const isEmpty = !query.isLoading && !query.isError && providers.length === 0;

  if (__DEV__ && isEmpty) {
    console.warn(
      `[bills] GET /bills/services?kind=${kind} returned an empty catalogue. Nothing can be quoted until the backend imports it (npm run catalog:sync).`
    );
  }

  const { refetch } = query;
  const retry = useCallback(async () => {
    const result = await refetch();
    if (!result.isError && (result.data?.length ?? 0) === 0) {
      toast.show({
        tone: 'warning',
        message: 'Still nothing here. This is on us, not your account.',
      });
    }
  }, [refetch, toast]);

  return {
    providers,
    isEmpty,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch,
    retry,
  };
}
