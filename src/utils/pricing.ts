import { PRICE_BASE, PRICE_PER_KM, PRICE_MINIMUM, VEHICLE_MULTIPLIERS } from '@/constants/business';
import { VehicleType } from '@/types';

export function calculatePrice(distanceKm: number, vehicleType: VehicleType = 'standard'): number {
  const multiplier = VEHICLE_MULTIPLIERS[vehicleType];
  const computed = (PRICE_BASE + PRICE_PER_KM * distanceKm) * multiplier;
  return Math.max(PRICE_MINIMUM, Math.round(computed * 100) / 100);
}

export function formatPrice(price: number): string {
  return price.toFixed(2) + ' €';
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return minutes + ' min';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}min` : `${h}h`;
}

export function formatDistance(km: number): string {
  if (km < 1) return Math.round(km * 1000) + ' m';
  return km.toFixed(1) + ' km';
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(date);
}

export function haversineDistance(
  lat1: number, lng1: number,
  lat2: number, lng2: number,
): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lng2 - lng1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
