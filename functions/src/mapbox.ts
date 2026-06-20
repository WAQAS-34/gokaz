import {onCall, HttpsError} from "firebase-functions/https";
import {defineSecret} from "firebase-functions/params";

const mapboxToken = defineSecret("MAPBOX_TOKEN");

const BASE_SEARCH = "https://api.mapbox.com/search/searchbox/v1";
const BASE_DIRECTIONS = "https://api.mapbox.com/directions/v5/mapbox";

const requireAuth = (uid: string | undefined): void => {
  if (!uid) {
    throw new HttpsError("unauthenticated", "Authentication required");
  }
};

/** Proxy Mapbox suggest location endpoint. */
export const mapboxSearch = onCall(
  {secrets: [mapboxToken], invoker: "public"},
  async (request) => {
    requireAuth(request.auth?.uid);
    const {query, proximity, sessionToken} = request.data as {
      query: string;
      proximity?: [number, number];
      sessionToken: string;
    };

    const params = new URLSearchParams({
      q: query,
      access_token: mapboxToken.value(),
      language: "fr",
      limit: "5",
      ...(proximity && {proximity: proximity.join(",")}),
    });

    const res = await fetch(
      `${BASE_SEARCH}/suggest?${params}&session_token=${sessionToken}`,
    );
    if (!res.ok) throw new HttpsError("internal", "Search failed");
    return res.json() as Promise<unknown>;
  },
);

/** Proxy Mapbox retrieve address endpoint. */
export const mapboxRetrieve = onCall(
  {secrets: [mapboxToken], invoker: "public"},
  async (request) => {
    requireAuth(request.auth?.uid);
    const {mapboxId, sessionToken} = request.data as {
      mapboxId: string;
      sessionToken: string;
    };

    const params = new URLSearchParams({
      access_token: mapboxToken.value(),
    });
    const path = `${BASE_SEARCH}/retrieve/${mapboxId}`;
    const res = await fetch(
      `${path}?${params}&session_token=${sessionToken}`,
    );
    if (!res.ok) throw new HttpsError("internal", "Retrieve failed");
    return res.json() as Promise<unknown>;
  },
);

/** Proxy Mapbox driving-traffic endpoint. */
export const mapboxRoute = onCall(
  {secrets: [mapboxToken], invoker: "public"},
  async (request) => {
    requireAuth(request.auth?.uid);
    const {origin, destination} = request.data as {
      origin: [number, number];
      destination: [number, number];
    };

    const coords = `${origin.join(",")};${destination.join(",")}`;
    const params = new URLSearchParams({
      access_token: mapboxToken.value(),
      geometries: "geojson",
      overview: "full",
      language: "fr",
    });

    const res = await fetch(
      `${BASE_DIRECTIONS}/driving-traffic/${coords}?${params}`,
    );
    if (!res.ok) throw new HttpsError("internal", "Directions failed");
    return res.json() as Promise<unknown>;
  },
);

/** Proxy Mapbox Search reverse geocode endpoint. */
export const mapboxReverseGeocode = onCall(
  {secrets: [mapboxToken], invoker: "public"},
  async (request) => {
    requireAuth(request.auth?.uid);
    const {lng, lat} = request.data as {lng: number; lat: number};

    const params = new URLSearchParams({
      longitude: lng.toString(),
      latitude: lat.toString(),
      access_token: mapboxToken.value(),
      language: "fr",
      limit: "1",
    });

    const res = await fetch(`${BASE_SEARCH}/reverse?${params}`);
    if (!res.ok) return null;
    return res.json() as Promise<unknown>;
  },
);
