import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Btn, Card } from '@/components/ui';
import { C, F } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { listenToDriver } from '@/services/firebase/rideService';

interface Props {
  onNavigate: (screen: string) => void;
}

const STEPS = [
  { icon: '⏰', title: 'Vérification sous 24h', sub: 'Nous vérifions vos informations', color: C.purple },
  { icon: '🔔', title: 'Notification par email', sub: 'Dès la vérification terminée', color: C.orange },
  { icon: '✅', title: 'Compte activé', sub: 'Vous pouvez commencer à conduire', color: C.success },
];

export function DriverPendingScreen({ onNavigate }: Props) {
  const user = useAppStore((s) => s.user);
  const setDriver = useAppStore((s) => s.setDriver);
  const driver = useAppStore((s) => s.driver);

  useEffect(() => {
    if (!user) return;
    const unsub = listenToDriver(user.id, (updatedDriver) => {
      setDriver(updatedDriver);
      if (updatedDriver.approvalStatus === 'approved') {
        onNavigate('driverHome');
      }
    });
    return unsub;
  }, [user]);

  const isRejected = driver?.approvalStatus === 'rejected';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.purpleDark, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <View style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: isRejected ? C.error + '22' : C.success + '22', alignItems: 'center', justifyContent: 'center', marginBottom: 24, borderWidth: 2, borderColor: isRejected ? C.error : C.success }}>
        <Text style={{ fontSize: 60 }}>{isRejected ? '❌' : '✅'}</Text>
      </View>

      <Text style={{ fontFamily: F.black, color: C.white, fontSize: 24, marginBottom: 8, textAlign: 'center' }}>
        {isRejected ? 'Dossier refusé' : 'Vérification en cours'}
      </Text>
      <Text style={{ fontFamily: F.regular, color: C.muted, fontSize: 14, textAlign: 'center', marginBottom: 32 }}>
        {isRejected
          ? 'Votre dossier n\'a pas été accepté.\nContactez-nous pour plus d\'informations.'
          : 'Merci d\'avoir envoyé vos informations.\nNotre équipe va les vérifier.'}
      </Text>

      {!isRejected && STEPS.map((s) => (
        <View key={s.title} style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16, width: '100%' }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: s.color + '22', alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
            <Text style={{ fontSize: 18 }}>{s.icon}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.bold, color: C.white, fontSize: 14 }}>{s.title}</Text>
            <Text style={{ fontFamily: F.regular, color: C.muted, fontSize: 12 }}>{s.sub}</Text>
          </View>
        </View>
      ))}

      <Card style={{ width: '100%', alignItems: 'center', marginTop: 16, marginBottom: 24 }}>
        <Text style={{ fontFamily: F.regular, color: C.muted, fontSize: 12 }}>Une question ?</Text>
        <Text style={{ fontFamily: F.bold, color: C.orange, fontSize: 14 }}>gokaz.app@gmail.com</Text>
      </Card>

      <Btn title="Retour à l'accueil" onPress={() => onNavigate('login')} variant="outline" style={{ width: '100%' }} />
    </SafeAreaView>
  );
}
