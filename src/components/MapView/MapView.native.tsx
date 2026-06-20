import React, { useRef, useEffect, useState } from 'react';
import { StyleSheet, View, Image, ImageSourcePropType } from 'react-native';
import Mapbox, {
  MapView as RNMapView,
  Camera,
  ShapeSource,
  LineLayer,
  PointAnnotation,
  UserLocation,
} from '@rnmapbox/maps';


Mapbox.setAccessToken(process.env.EXPO_PUBLIC_MAPBOX_TOKEN!);

export interface MapMarker {
  id: string;
  coordinates: [number, number];
  color?: string;
  icon?: ImageSourcePropType;
}

export interface MapViewProps {
  route?: GeoJSON.LineString;
  markers?: MapMarker[];
  followUserLocation?: boolean;
  style?: object;
}

export function MapView({ route, markers = [], followUserLocation = false, style }: MapViewProps) {
  const cameraRef = useRef<Camera>(null);
  const [ready, setReady] = useState(false);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const hasZoomed = useRef(false);

  useEffect(() => {
    if (!route || !cameraRef.current) return;
    const coords = route.coordinates as [number, number][];
    const lngs = coords.map((c) => c[0]);
    const lats = coords.map((c) => c[1]);
    cameraRef.current.fitBounds(
      [Math.min(...lngs), Math.min(...lats)],
      [Math.max(...lngs), Math.max(...lats)],
      60,
      500,
    );
  }, [route]);

  return (
    <View 
    style={[styles.container, style]}
    onLayout={({ nativeEvent }) => {
      if (nativeEvent.layout.width > 0 && nativeEvent.layout.height > 0) {
        setReady(true);
      }
    }}>
      {ready && (
        <RNMapView style={styles.map} styleURL={Mapbox.StyleURL.Street} logoEnabled={false} attributionEnabled={false}>
          <Camera
            ref={cameraRef}
            defaultSettings={{
              centerCoordinate: [-61.5509, 16.1765],
              zoomLevel: 7,
            }}
          />

          {route && (
            <ShapeSource id="route" shape={route}>
              <LineLayer
                id="routeLine"
                style={{
                  lineColor: '#6C1DC7',
                  lineWidth: 4,
                  lineCap: 'round',
                  lineJoin: 'round',
                }}
              />
            </ShapeSource>
          )}

          {markers
            .filter((m) => Array.isArray(m.coordinates) && m.coordinates.length === 2 && m.coordinates.every(Number.isFinite))
            .map((m) => (
              <PointAnnotation key={m.id} id={m.id} coordinate={m.coordinates}>
                {m.icon ? (
                  <Image source={m.icon} style={styles.markerIcon} resizeMode="contain" />
                ) : (
                  <View style={[styles.marker, { backgroundColor: m.color ?? '#6C1DC7' }]} />
                )}
              </PointAnnotation>
            ))
          }

          <UserLocation
            visible
            onUpdate={(loc) => {
              const coords: [number, number] = [loc.coords.longitude, loc.coords.latitude];
              setUserLocation(coords);
              if (!hasZoomed.current && cameraRef.current) {
                cameraRef.current.setCamera({
                  centerCoordinate: coords,
                  zoomLevel: 15,
                  animationDuration: 1000,
                  animationMode: 'flyTo',
                });
                hasZoomed.current = true;
              }
            }}
          />
        </RNMapView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { height: 200, borderRadius: 20, overflow: 'hidden' },
  map: { flex: 1 },
  marker: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: '#fff' },
  markerIcon: { width: 28, height: 28 },
});
