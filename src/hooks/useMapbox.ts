import { useState, useCallback, useRef } from 'react';
import {
  searchAddress,
  retrieveAddress,
  getRoute,
  SearchSuggestion,
  RouteResult,
} from '@/services/mapbox';

interface UseAddressSearchResult {
  suggestions: SearchSuggestion[];
  isSearching: boolean;
  search: (query: string, proximity?: [number, number]) => Promise<void>;
  retrieve: (suggestion: SearchSuggestion) => Promise<SearchSuggestion>;
  clear: () => void;
}

export function useAddressSearch(): UseAddressSearchResult {
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const search = useCallback(async (query: string, proximity?: [number, number]) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query.trim()) { setSuggestions([]); return; }

    debounceRef.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        const results = await searchAddress(query, proximity);
        setSuggestions(results);
      } catch {
        setSuggestions([]);
      } finally {
        setIsSearching(false);
      }
    }, 300);
  }, []);

  const retrieve = useCallback(async (suggestion: SearchSuggestion): Promise<SearchSuggestion> => {
    if (suggestion.coordinates) return suggestion;
    return retrieveAddress(suggestion.mapbox_id);
  }, []);

  const clear = useCallback(() => setSuggestions([]), []);

  return { suggestions, isSearching, search, retrieve, clear };
}

interface UseRouteResult {
  route: RouteResult | null;
  isRouting: boolean;
  error: string | null;
  fetchRoute: (origin: [number, number], destination: [number, number]) => Promise<RouteResult | null>;
  clearRoute: () => void;
}

export function useRoute(): UseRouteResult {
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [isRouting, setIsRouting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRoute = useCallback(async (
    origin: [number, number],
    destination: [number, number],
  ): Promise<RouteResult | null> => {
    setIsRouting(true);
    setError(null);
    try {
      const result = await getRoute(origin, destination);
      setRoute(result);
      return result;
    } catch (e) {
      setError('Impossible de calculer l\'itinéraire');
      return null;
    } finally {
      setIsRouting(false);
    }
  }, []);

  const clearRoute = useCallback(() => { setRoute(null); setError(null); }, []);

  return { route, isRouting, error, fetchRoute, clearRoute };
}
