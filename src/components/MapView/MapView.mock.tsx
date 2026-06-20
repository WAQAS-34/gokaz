import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { C, F } from '@/constants/theme';

export interface MapMarker {
  id: string;
  coordinates: [number, number];
  color?: string;
}

export interface MapViewProps {
  route?: GeoJSON.LineString;
  markers?: MapMarker[];
  followUserLocation?: boolean;
  style?: object;
}

export function MapView({ markers = [], style }: MapViewProps) {
  return (
    <View style={[styles.container, style]}>
      <Text style={styles.label}>🗺️ Carte (mode dev)</Text>
      <View style={styles.dots}>
        {markers.map((m) => (
          <View key={m.id} style={[styles.dot, { backgroundColor: m.color ?? C.purple }]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 200,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#2A1A4A',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  label: { fontFamily: F.semi, color: '#ffffff55', fontSize: 14 },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
