import React from 'react';
import { View, Text, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Btn } from '@/components/ui';
import { BottomTab } from '@/components/shared/BottomTab';
import { C, F } from '@/constants/theme';
import { IMG } from '@/constants/images';
import { Ride } from '@/types';
import { formatDistance, formatDuration, formatPrice } from '@/utils/pricing';

const BG = '#F5F2FF';

interface Props {
  ride: Ride;
  onComplete: () => void;
  onNavigate: (screen: string) => void;
}

export function RideInProgressStep({ ride, onComplete, onNavigate }: Props) {
  return (
    <View style={{ flex: 1, backgroundColor: BG }}>
      <SafeAreaView style={{ backgroundColor: C.purpleDark }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 }}>
          <Text style={{ fontFamily: F.bold, color: C.white, fontSize: 18 }}>Course en cours</Text>
          <View style={{ backgroundColor: C.error, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 }}>
            <Text style={{ fontFamily: F.bold, color: C.white, fontSize: 12 }}>SOS</Text>
          </View>
        </View>
      </SafeAreaView>

      <View style={{ height: 280, overflow: 'hidden' }}>
        <Image source={{ uri: IMG.mapGuadeloupe }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(108,29,199,0.2)' }} />
      </View>

      <View style={{ flex: 1, padding: 16 }}>
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: C.lightGray }}>
          <Text style={{ fontFamily: F.regular, color: '#666', fontSize: 12 }}>Destination</Text>
          <Text style={{ fontFamily: F.bold, color: '#333', fontSize: 14 }}>{ride.destination.address}</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
            <View>
              <Text style={{ fontFamily: F.regular, color: '#666', fontSize: 11 }}>Distance</Text>
              <Text style={{ fontFamily: F.bold, color: '#333' }}>{formatDistance(ride.distanceKm)}</Text>
            </View>
            <View>
              <Text style={{ fontFamily: F.regular, color: '#666', fontSize: 11 }}>Durée est.</Text>
              <Text style={{ fontFamily: F.bold, color: '#333' }}>{formatDuration(ride.durationMin)}</Text>
            </View>
            <View>
              <Text style={{ fontFamily: F.regular, color: '#666', fontSize: 11 }}>Prix</Text>
              <Text style={{ fontFamily: F.bold, color: C.purple }}>{formatPrice(ride.price)}</Text>
            </View>
          </View>
        </View>
        <Btn title="Terminer la course" onPress={onComplete} variant="orange" />
      </View>

      <BottomTab active="rides" onNavigate={onNavigate} isDriver />
    </View>
  );
}
