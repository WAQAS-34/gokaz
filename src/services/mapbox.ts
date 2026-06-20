import { httpsCallable } from 'firebase/functions';
import { functions } from './firebase/config';

const searchFn = httpsCallable(functions, 'mapboxSearch');
const retrieveFn = httpsCallable(functions, 'mapboxRetrieve');
const routeFn = httpsCallable(functions, 'mapboxRoute');
const reverseGeocodeFn = httpsCallable(functions, 'mapboxReverseGeocode');

export interface SearchSuggestion {
  mapbox_id: string;
  name: string;
  full_address: string;
  coordinates?: [number, number];
}

export interface RouteResult {
  distanceKm: number;
  durationMin: number;
  geometry: GeoJSON.LineString;
}

export async function searchAddress(
  query: string,
  proximity?: [number, number],
): Promise<SearchSuggestion[]> {
  const { data } = await searchFn({ query, proximity, sessionToken: sessionToken() });
  const d = data as any;
  return (d.suggestions ?? []).map((s: any) => ({
    mapbox_id: s.mapbox_id,
    name: s.name,
    full_address: s.full_address ?? s.place_formatted ?? s.name,
    coordinates: s.geometry?.coordinates,
  }));
}

export async function retrieveAddress(mapbox_id: string): Promise<SearchSuggestion> {
  const { data } = await retrieveFn({ mapboxId: mapbox_id, sessionToken: sessionToken() });
  const d = data as any;
  const feature = d.features?.[0];
  return {
    mapbox_id,
    name: feature.properties.name,
    full_address: feature.properties.full_address ?? feature.properties.name,
    coordinates: feature.geometry.coordinates,
  };
}

export async function getRoute(
  origin: [number, number],
  destination: [number, number],
): Promise<RouteResult> {
  const { data } = await routeFn({ origin, destination });
  const d = data as any;
  const route = d.routes?.[0];
  if (!route) throw new Error('No route found');
  return {
    distanceKm: Math.round((route.distance / 1000) * 10) / 10,
    durationMin: Math.round(route.duration / 60),
    geometry: route.geometry,
  };
}

export async function reverseGeocode(lng: number, lat: number): Promise<string | null> {
  const { data } = await reverseGeocodeFn({ lng, lat });
  const d = data as any;
  if (!d) return null;
  const feature = d.features?.[0];
  if (!feature) return null;
  return feature.properties.full_address ?? feature.properties.name ?? null;
}

let _sessionToken: string | null = null;
let _sessionExpiry = 0;

function sessionToken(): string {
  const now = Date.now();
  if (!_sessionToken || now > _sessionExpiry) {
    _sessionToken = `${now}-${Math.random().toString(36).slice(2)}`;
    _sessionExpiry = now + 2 * 60 * 1000;
  }
  return _sessionToken;
}
