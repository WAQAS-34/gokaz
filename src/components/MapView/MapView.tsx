import React, { useEffect, useRef, useState } from 'react';
import { Map, Source, Layer, type LayerProps } from 'react-map-gl/mapbox';

export interface MapMarker {
  id: string;
  coordinates: [number, number];
  color?: string;
}

export interface MapViewProps {
  route?: GeoJSON.LineString;
  markers?: MapMarker[];
  style?: React.CSSProperties;
}

const ISLAND_CENTER = { lng: -61.5509, lat: 16.1765 };

const routeLayer: LayerProps = {
  id: 'routeLine',
  type: 'line',
  paint: { 'line-color': '#6C1DC7', 'line-width': 4 },
  layout: { 'line-cap': 'round', 'line-join': 'round' },
};

const pointLayer: LayerProps = {
  id: 'points-layer',
  type: 'circle',
  paint: {
    'circle-radius': ['get', 'radius'],
    'circle-color': ['get', 'color'],
    'circle-stroke-width': ['get', 'strokeWidth'],
    'circle-stroke-color': '#ffffff',
  },
};

export function MapView({ route, markers = [], style }: MapViewProps) {
  const mapRef = useRef<InstanceType<typeof Map>>(null);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  function handleMapLoad() {
    setMapLoaded(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLocation([pos.coords.longitude, pos.coords.latitude]),
      () => {}
    );
  }

  useEffect(() => {
    if (!route || !mapRef.current) return;
    const coords = route.coordinates as [number, number][];
    if (coords.length < 2) return;
    const lngs = coords.map((c) => c[0]);
    const lats = coords.map((c) => c[1]);
    mapRef.current.getMap().fitBounds(
      [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]],
      { padding: 60, duration: 500 },
    );
  }, [route]);

  useEffect(() => {
    if (!userLocation || !mapRef.current) return;
    mapRef.current.getMap().flyTo({
      center: userLocation,
      zoom: 15,
      duration: 10000,
    });
  }, [userLocation]);

  const pointFeatures = [
    ...markers.map((m) => ({
      type: 'Feature' as const,
      geometry: { type: 'Point' as const, coordinates: m.coordinates },
      properties: { color: m.color ?? '#6C1DC7', radius: 7, strokeWidth: 2 },
    })),
    ...(userLocation ? [{
      type: 'Feature' as const,
      geometry: { type: 'Point' as const, coordinates: userLocation },
      properties: { color: '#4A90E2', radius: 8, strokeWidth: 3 },
    }] : []),
  ];

  return (
    <div style={{ height: 200, borderRadius: 20, overflow: 'hidden', ...style }}>
      {!mapLoaded && (
        <div style={{
          position: 'absolute', inset: 0,
          backgroundColor: '#F5F3FF',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1,
        }}>
          <span style={{ color: '#6C1DC7', fontSize: 13 }}>Chargement de la carte...</span>
        </div>
      )}

      <Map
        ref={mapRef}
        mapboxAccessToken={process.env.EXPO_PUBLIC_MAPBOX_TOKEN}
        mapStyle="mapbox://styles/mapbox/streets-v12"
        initialViewState={{ longitude: ISLAND_CENTER.lng, latitude: ISLAND_CENTER.lat, zoom: 8 }}
        style={{ width: '100%', height: '100%' }}
        onLoad={handleMapLoad}
      >
        {route && (
          <Source id="route" type="geojson" data={route}>
            <Layer {...routeLayer} />
          </Source>
        )}

        {pointFeatures.length > 0 && (
          <Source id="points" type="geojson" data={{ type: 'FeatureCollection', features: pointFeatures }}>
            <Layer {...pointLayer} />
          </Source>
        )}
      </Map>
    </div>
  );
}