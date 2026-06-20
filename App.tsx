import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from '@/navigation/RootNavigator';
import { useFonts } from '@/hooks/useFonts';
import { LoadingScreen } from '@/screens/LoadingScreen';

export default function App() {
  const fontsLoaded = useFonts();

  if (!fontsLoaded) return <LoadingScreen />;

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <RootNavigator />
    </SafeAreaProvider>
  );
}
