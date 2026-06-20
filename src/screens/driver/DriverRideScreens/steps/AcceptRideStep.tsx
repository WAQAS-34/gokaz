import React from 'react';
import { View, Text, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Btn } from '@/components/ui';
import { BottomTab } from '@/components/shared/BottomTab';
import { C, F } from '@/constants/theme';
import { IMG } from '@/constants/images';
import { Ride } from '@/types';
import { formatDistance, formatDuration, formatPrice } from '@/utils/pricing';

const BG = '#F5F2FF';
const CARD = '#FFFFFF';
const TEXT_DARK = '#1A1040';
const TEXT_MUTED = '#9490A0';

interface Props {
  ride: Ride;
  onAccept: () => void;
  onDecline: () => void;
  onNavigate: (screen: string) => void;
}

export function AcceptRideStep({ ride, onAccept, onDecline, onNavigate }: Props) {

  return (
    <View style={{ flex: 1, backgroundColor: BG }}>
      <SafeAreaView style={{ backgroundColor: C.purpleDark }}>
        <View style={{ padding: 16 }}>
          <Text style={{ fontFamily: F.bold, color: C.white, fontSize: 18 }}>Nouvelle course</Text>
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24 }}>
        <View style={{ height: 180, borderRadius: 20, overflow: 'hidden', marginBottom: 16 }}>
          <Image source={{ uri: IMG.mapGuadeloupe }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(108,29,199,0.15)' }} />
        </View>

        {/* Route card */}
        <View style={{ backgroundColor: CARD, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: C.lightGray }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: C.success, marginRight: 10 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.regular, color: TEXT_MUTED, fontSize: 11 }}>Départ</Text>
              <Text style={{ fontFamily: F.bold, color: TEXT_DARK, fontSize: 13 }} numberOfLines={1}>{ride.pickup.address}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: C.orange, marginRight: 10 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.regular, color: TEXT_MUTED, fontSize: 11 }}>Arrivée</Text>
              <Text style={{ fontFamily: F.bold, color: TEXT_DARK, fontSize: 13 }} numberOfLines={1}>{ride.destination.address}</Text>
            </View>
          </View>
        </View>

        {/* Stats row */}
        <View style={{ backgroundColor: CARD, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: C.lightGray, flexDirection: 'row', justifyContent: 'space-between' }}>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontFamily: F.regular, color: TEXT_MUTED, fontSize: 11 }}>Distance</Text>
            <Text style={{ fontFamily: F.bold, color: TEXT_DARK, fontSize: 18 }}>{formatDistance(ride.distanceKm)}</Text>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontFamily: F.regular, color: TEXT_MUTED, fontSize: 11 }}>Durée</Text>
            <Text style={{ fontFamily: F.bold, color: TEXT_DARK, fontSize: 18 }}>{formatDuration(ride.durationMin)}</Text>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontFamily: F.regular, color: TEXT_MUTED, fontSize: 11 }}>Prix</Text>
            <Text style={{ fontFamily: F.black, color: TEXT_DARK, fontSize: 20 }}>{formatPrice(ride.price)}</Text>
          </View>
        </View>

        {/* Payment */}
        <View style={{ backgroundColor: CARD, borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: C.lightGray, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontFamily: F.regular, color: TEXT_MUTED, fontSize: 13 }}>Méthode de paiement</Text>
          <Text style={{ fontFamily: F.bold, color: TEXT_DARK, fontSize: 14 }}>{ride.paymentMethod === 'card' ? 'Carte bancaire' : 'Espèces'}</Text>
        </View>

        <Btn title="Accepter →" onPress={onAccept} variant="orange" style={{ marginBottom: 10 }} />
        <Btn title="Refuser" onPress={onDecline} variant="danger" />
      </ScrollView>

      <BottomTab active="rides" onNavigate={onNavigate} isDriver />
    </View>
  );
}
