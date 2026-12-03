import { Lightbulb, Phone, Tv, Wifi, type LucideIcon } from 'lucide-react-native';
import type { ServiceKind } from '@/types/domain';

export interface ServiceMeta {
  label: string;
  plural: string;
  icon: LucideIcon;
  tint: string;
  route: '/bills/airtime' | '/bills/data' | '/bills/electricity' | '/bills/cable';
  blurb: string;
}

export const SERVICE_META: Record<ServiceKind, ServiceMeta> = {
  AIRTIME: {
    label: 'Airtime',
    plural: 'Airtime',
    icon: Phone,
    tint: '#14D9C4',
    route: '/bills/airtime',
    blurb: 'Top up any Nigerian number',
  },
  DATA: {
    label: 'Data',
    plural: 'Data',
    icon: Wifi,
    tint: '#4EA8DE',
    route: '/bills/data',
    blurb: 'Daily, weekly and monthly plans',
  },
  ELECTRICITY: {
    label: 'Electricity',
    plural: 'Electricity',
    icon: Lightbulb,
    tint: '#F5B851',
    route: '/bills/electricity',
    blurb: 'Prepaid tokens and postpaid bills',
  },
  CABLE: {
    label: 'TV',
    plural: 'Cable TV',
    icon: Tv,
    tint: '#B084F5',
    route: '/bills/cable',
    blurb: 'DStv, GOtv and Startimes',
  },
};

export const SERVICE_KINDS: ServiceKind[] = ['AIRTIME', 'DATA', 'ELECTRICITY', 'CABLE'];

export const QUICK_ACTION_KINDS: ServiceKind[] = ['AIRTIME', 'DATA', 'ELECTRICITY', 'CABLE'];
