import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { GokazLogo } from '@/components/ui';
import { C, F } from '@/constants/theme';

export function LoadingScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: C.purpleDark, alignItems: 'center', justifyContent: 'center' }}>
      <GokazLogo size={36} />
      <Text style={{ fontFamily: F.regular, color: C.muted, fontSize: 13, marginTop: 8, marginBottom: 40, fontStyle: 'italic' }}>
        Boujé. Livré. Déplacé.
      </Text>
      <ActivityIndicator size="large" color={C.orange} />
    </View>
  );
}
