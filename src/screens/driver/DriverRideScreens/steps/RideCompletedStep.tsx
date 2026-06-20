import React from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Btn, Card } from '@/components/ui';
import { C, F } from '@/constants/theme';
import { Ride } from '@/types';
import { formatDistance, formatDuration, formatPrice } from '@/utils/pricing';
import { PLATFORM_FEE_PERCENT as FEE } from '@/constants/business';

interface Props {
  ride: Ride;
  onBack: () => void;
}

export function RideCompletedStep({ ride, onBack }: Props) {
  const driverEarnings = ride.price * (1 - FEE);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.purpleDark, padding: 24 }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: C.success, alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
          <Text style={{ fontSize: 40 }}>✓</Text>
        </View>
        <Text style={{ fontFamily: F.black, color: C.white, fontSize: 24, marginBottom: 4 }}>Course terminée !</Text>
        <Text style={{ fontFamily: F.regular, color: C.muted, fontSize: 14, marginBottom: 24 }}>Merci d'avoir choisi GOKAZ</Text>

        <Card style={{ width: '100%', marginBottom: 24 }}>
          {[
            { label: 'Distance parcourue', value: formatDistance(ride.distanceKm) },
            { label: 'Durée totale', value: formatDuration(ride.durationMin) },
            { label: 'Prix de la course', value: formatPrice(ride.price) },
            { label: 'Paiement', value: ride.paymentMethod === 'card' ? '💳 Carte' : '💵 Espèces' },
          ].map((r) => (
            <View key={r.label} style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
              <Text style={{ fontFamily: F.regular, color: C.muted, fontSize: 13 }}>{r.label}</Text>
              <Text style={{ fontFamily: F.semi, color: C.white, fontSize: 13 }}>{r.value}</Text>
            </View>
          ))}
          <View style={{ height: 1, backgroundColor: C.purpleLight, marginVertical: 12 }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontFamily: F.bold, color: C.white, fontSize: 15 }}>Votre gain</Text>
            <View>
              <Text style={{ fontFamily: F.black, color: C.orange, fontSize: 24 }}>{formatPrice(driverEarnings)}</Text>
              <Text style={{ fontFamily: F.regular, color: C.muted, fontSize: 11, textAlign: 'right' }}>Après commission (20%)</Text>
            </View>
          </View>
        </Card>
      </View>

      <Btn title="Retour au dashboard" onPress={onBack} variant="orange" />
    </SafeAreaView>
  );
}
