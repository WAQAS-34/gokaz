import React, { useEffect, useRef } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { BottomTab } from '@/components/shared/BottomTab';
import { RideRequestCard } from '@/components/shared/RideRequestCard';
import { C, F } from '@/constants/theme';
import { RideWithProximity } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import { getPendingRidesForDriver } from '@/services/firebase/rideService';

const BG = '#F5F2FF';
const CARD = '#FFFFFF';
const TEXT_MUTED = '#9490A0';

interface Props {
  onSelectRide: (ride: RideWithProximity) => void;
  onNavigate: (screen: string) => void;
}

export function RideListStep({ onSelectRide, onNavigate }: Props) {
  const availableRides = useAppStore((s) => s.availableRides);
  const setAvailableRides = useAppStore((s) => s.setAvailableRides);
  const driver = useAppStore((s) => s.driver);
  const driverLocation = useAppStore((s) => s.driverLocation);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!driver || !driverLocation) return;

    const poll = async () => {
      try {
        const rides = await getPendingRidesForDriver(driver.vehicle.type, driverLocation);
        setAvailableRides(rides);
      } catch {}
    };

    poll();
    intervalRef.current = setInterval(poll, 5000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [driver?.vehicle.type, driverLocation?.lat, driverLocation?.lng]);

  return (
    <View style={{ flex: 1, backgroundColor: BG }}>
      <SafeAreaView style={{ backgroundColor: C.purpleDark }}>
        <View style={{ padding: 16 }}>
          <Text style={{ fontFamily: F.bold, color: C.white, fontSize: 18 }}>Courses disponibles</Text>
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24, gap: 12 }}>
        {!driver?.isOnline ? (
          <View style={{ backgroundColor: CARD, borderRadius: 16, padding: 24, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 1 }}>
            <MaterialIcons name="wifi-off" size={40} color={TEXT_MUTED} style={{ marginBottom: 12 }} />
            <Text style={{ fontFamily: F.semi, color: TEXT_MUTED, fontSize: 14 }}>Vous êtes hors ligne</Text>
            <Text style={{ fontFamily: F.regular, color: TEXT_MUTED, fontSize: 12, marginTop: 4, textAlign: 'center' }}>
              Passez en ligne depuis l'accueil pour recevoir de nouvelles courses.
            </Text>
          </View>
        ) : availableRides.length > 0 ? availableRides.map((ride) => (
          <RideRequestCard
            key={ride.id}
            ride={ride}
            onPress={() => onSelectRide(ride)}
          />
        )) : (
          <View style={{ backgroundColor: CARD, borderRadius: 16, padding: 24, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 1 }}>
            <MaterialIcons name="local-taxi" size={40} color={TEXT_MUTED} style={{ marginBottom: 12 }} />
            <Text style={{ fontFamily: F.semi, color: TEXT_MUTED, fontSize: 14 }}>Aucune course disponible</Text>
            <Text style={{ fontFamily: F.regular, color: TEXT_MUTED, fontSize: 12, marginTop: 4, textAlign: 'center' }}>
              Les nouvelles courses apparaîtront ici automatiquement.
            </Text>
          </View>
        )}
      </ScrollView>

      <BottomTab active="rides" onNavigate={onNavigate} isDriver />
    </View>
  );
}
