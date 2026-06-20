import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Btn } from '@/components/ui';
import { BottomTab } from '@/components/shared/BottomTab';
import { C, F } from '@/constants/theme';
import { IMG } from '@/constants/images';
import { Ride } from '@/types';

const BG = '#F5F2FF';

interface Props {
  ride: Ride;
  onArrived: () => void;
  onNavigate: (screen: string) => void;
}

export function DriveToPickupStep({ ride, onArrived, onNavigate }: Props) {
  return (
    <View style={{ flex: 1, backgroundColor: BG }}>
      <SafeAreaView style={{ backgroundColor: C.purpleDark }}>
        <View style={{ padding: 16 }}>
          <Text style={{ fontFamily: F.bold, color: C.white, fontSize: 18 }}>En route vers le client</Text>
        </View>
      </SafeAreaView>

      <View style={{ height: 280, overflow: 'hidden' }}>
        <Image source={{ uri: IMG.mapGuadeloupe }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(108,29,199,0.2)' }} />
        <View style={{ position: 'absolute', top: 20, left: 20, backgroundColor: 'white', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 }}>
          <Text style={{ fontFamily: F.bold, color: C.purple, fontSize: 12 }} numberOfLines={1}>{ride.pickup.address}</Text>
        </View>
      </View>

      <View style={{ flex: 1, padding: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: C.lightGray }}>
          <Image source={{ uri: IMG.driver }} style={{ width: 48, height: 48, borderRadius: 24, marginRight: 12 }} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.bold, color: '#333', fontSize: 16 }}>Client</Text>
            <Text style={{ fontFamily: F.regular, color: '#888', fontSize: 13 }}>{ride.pickup.address}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.purple + '22', alignItems: 'center', justifyContent: 'center' }}>
              <Text>📞</Text>
            </TouchableOpacity>
            <TouchableOpacity style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#25D36622', alignItems: 'center', justifyContent: 'center' }}>
              <Text>💬</Text>
            </TouchableOpacity>
          </View>
        </View>
        <Btn title="Je suis arrivé" onPress={onArrived} variant="purple" />
      </View>

      <BottomTab active="rides" onNavigate={onNavigate} isDriver />
    </View>
  );
}
