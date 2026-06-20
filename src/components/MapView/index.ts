import { Platform } from 'react-native';

export { MapView } from './MapView.native'; // swap to './MapView.mock' to mock map

// Re-export from web when bundler resolves .web.tsx
// metro/webpack picks the right file via platform extension
