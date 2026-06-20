import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Btn } from '@/components/ui';
import { C, F } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { updateDriverVehicle } from '@/services/firebase/authService';
import { VehicleType } from '@/types';

interface Props {
  onNavigate: (screen: string) => void;
}

const REQUIRED_DOCS = [
  { icon: '📄', label: 'Permis de conduire', sub: 'Recto / Verso' },
  { icon: '🪪', label: "Carte d'identité", sub: 'Recto / Verso' },
  { icon: '🏠', label: 'Justificatif de domicile', sub: 'Moins de 3 mois' },
  { icon: '🚗', label: 'Carte grise du véhicule', sub: 'Recto / Verso' },
  { icon: '📸', label: 'Photo du véhicule', sub: 'Extérieur' },
];

const VEHICLE_CLASSES: { type: VehicleType; label: string; desc: string }[] = [
  { type: 'standard', label: 'Standard', desc: '4 places' },
  { type: 'comfort', label: 'Confort', desc: '4 places • Premium' },
  { type: 'xl', label: 'XL', desc: '6 places' },
];

export function DriverOnboardingScreen({ onNavigate }: Props) {
  const user = useAppStore((s) => s.user);
  const setDriver = useAppStore((s) => s.setDriver);

  const [vehicleType, setVehicleType] = useState<VehicleType>('standard');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [color, setColor] = useState('');
  const [plate, setPlate] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!brand || !model || !plate || !color) {
      Alert.alert('Champs requis', 'Veuillez remplir la marque, le modèle, la couleur et la plaque d\'immatriculation.');
      return;
    }
    if (!user) return;

    setLoading(true);
    try {
      const vehicle = { type: vehicleType, brand, model, year, plate, color };
      await updateDriverVehicle(user.id, vehicle);
      // Update driver in store so routing reflects onboardingComplete
      setDriver({ id: user.id, userId: user.id, isOnline: false, approvalStatus: 'pending', location: { lat: 0, lng: 0 }, vehicle, documents: {}, onboardingComplete: true, ratingCount: 0, createdAt: new Date() });
      onNavigate('driverPending');
    } catch (e) {
      Alert.alert('Erreur', 'Impossible d\'enregistrer vos informations. Réessayez.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.purpleDark }}>
      <ScrollView contentContainerStyle={{ padding: 24 }}>
        <Text style={{ fontFamily: F.black, color: C.white, fontSize: 26, marginBottom: 4 }}>Devenir chauffeur</Text>
        <Text style={{ fontFamily: F.regular, color: C.muted, fontSize: 13, marginBottom: 24 }}>Rejoignez GOKAZ et gagnez de l'argent</Text>

        {REQUIRED_DOCS.map((doc) => (
          <View key={doc.label} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.purpleMid, borderRadius: 14, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: C.purpleLight }}>
            <Text style={{ fontSize: 24, marginRight: 14 }}>{doc.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.semi, color: C.white, fontSize: 14 }}>{doc.label}</Text>
              <Text style={{ fontFamily: F.regular, color: C.muted, fontSize: 12 }}>{doc.sub}</Text>
            </View>
            <Text style={{ fontSize: 20 }}>⬆️</Text>
          </View>
        ))}

        <Text style={{ fontFamily: F.bold, color: C.white, fontSize: 16, marginBottom: 14, marginTop: 8 }}>Classe du véhicule</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 20 }}>
          {VEHICLE_CLASSES.map((vc) => (
            <TouchableOpacity
              key={vc.type}
              onPress={() => setVehicleType(vc.type)}
              style={{ flex: 1, padding: 12, borderRadius: 14, backgroundColor: vehicleType === vc.type ? C.purple + '33' : C.purpleMid, borderWidth: vehicleType === vc.type ? 2 : 1, borderColor: vehicleType === vc.type ? C.purple : C.purpleLight, alignItems: 'center' }}
            >
              <Text style={{ fontFamily: F.bold, color: vehicleType === vc.type ? C.white : C.muted, fontSize: 13 }}>{vc.label}</Text>
              <Text style={{ fontFamily: F.regular, color: C.muted, fontSize: 10, textAlign: 'center' }}>{vc.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={{ fontFamily: F.bold, color: C.white, fontSize: 16, marginBottom: 14 }}>Informations sur le véhicule</Text>

        {[
          { label: 'Marque', value: brand, onChange: setBrand, placeholder: 'Ex : Toyota' },
          { label: 'Modèle', value: model, onChange: setModel, placeholder: 'Ex : Corolla' },
          { label: 'Année', value: year, onChange: setYear, placeholder: 'Ex : 2020' },
          { label: 'Couleur', value: color, onChange: setColor, placeholder: 'Ex : Blanc' },
          { label: 'Immatriculation', value: plate, onChange: setPlate, placeholder: 'Ex : AA-123-BB' },
        ].map((field) => (
          <View key={field.label} style={{ backgroundColor: C.purpleMid, borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.purpleLight }}>
            <Text style={{ fontFamily: F.regular, color: C.muted, fontSize: 11, marginBottom: 4 }}>{field.label}</Text>
            <TextInput
              value={field.value}
              onChangeText={field.onChange}
              placeholder={field.placeholder}
              placeholderTextColor={C.muted}
              style={{ fontFamily: F.regular, color: C.white, fontSize: 14 }}
            />
          </View>
        ))}

        {loading ? (
          <View style={{ marginTop: 8, alignItems: 'center' }}>
            <ActivityIndicator color={C.orange} />
          </View>
        ) : (
          <Btn title="Envoyer mes documents" onPress={handleSubmit} variant="orange" style={{ marginTop: 8 }} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
