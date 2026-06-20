import { VehicleType } from '@/types';

export const PLATFORM_FEE_PERCENT = 0.20;
export const PRICE_BASE = 6;
export const PRICE_PER_KM = 1.8;
export const PRICE_MINIMUM = 7.5;
export const DRIVER_PERIMETER_KM = 15;

export const GUADELOUPE_CENTER = { lat: 16.265, lng: -61.551 };

export const VEHICLE_MULTIPLIERS: Record<VehicleType, number> = {
  standard: 1.0,
  comfort: 1.5,
  xl: 2.1,
};
