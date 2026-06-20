import { calculatePrice } from '@/utils/pricing';
import { VehicleType } from '@/types';

const VEHICLE_DEFS: Array<{ name: string; desc: string; type: VehicleType }> = [
  { name: 'GOKAZ Standard', desc: '4 places • Le meilleur rapport qualité/prix', type: 'standard' },
  { name: 'GOKAZ Confort', desc: '4 places • Plus spacieux', type: 'comfort' },
  { name: 'GOKAZ XL', desc: '6 places • Grand véhicule', type: 'xl' },
];

export const VEHICLE_OPTIONS = (distanceKm: number) =>
  VEHICLE_DEFS.map((o) => ({ ...o, price: calculatePrice(distanceKm, o.type) }));

export const PAYMENT_OPTIONS = [
  { k: 'card', icon: '💳', label: 'Carte bancaire', sub: 'Paiement sécurisé' },
  { k: 'cash', icon: '💵', label: 'Espèces', sub: 'Paiement en cash' },
] as const;
