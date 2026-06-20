import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TouchableWithoutFeedback, TextInput, Alert, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Btn } from '@/components/ui';
import { C, F } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { submitRating } from '@/services/firebase/rideService';

interface Props {
  onNavigate: (screen: string) => void;
}

const RATING_LABELS = ['', 'Mauvais', 'Passable', 'Bien', 'Très bien', 'Excellent'];

export function ClientRatingScreen({ onNavigate }: Props) {
  const currentRide = useAppStore((s) => s.currentRide);
  const setCurrentRide = useAppStore((s) => s.setCurrentRide);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (rating === 0) {
      Alert.alert('Note requise', 'Veuillez attribuer une note à votre chauffeur.');
      return;
    }
    setSubmitting(true);
    try {
      if (currentRide?.id) {
        await submitRating(currentRide.id, rating, comment);
      }
    } catch {}
    setCurrentRide(null);
    onNavigate('clientHome');
  }

  function handleSkip() {
    setCurrentRide(null);
    onNavigate('clientHome');
  }

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
    <SafeAreaView style={{ flex: 1, backgroundColor: C.purpleDark, padding: 24 }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: C.success, alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
          <Text style={{ fontSize: 40 }}>✓</Text>
        </View>
        <Text style={{ fontFamily: F.black, color: C.white, fontSize: 24, marginBottom: 4, textAlign: 'center' }}>Course terminée !</Text>
        <Text style={{ fontFamily: F.regular, color: C.muted, fontSize: 14, marginBottom: 32, textAlign: 'center' }}>Merci d'avoir choisi GOKAZ</Text>

        <Text style={{ fontFamily: F.bold, color: C.white, fontSize: 16, marginBottom: 16 }}>Notez votre chauffeur</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
          {[1, 2, 3, 4, 5].map((s) => (
            <TouchableOpacity key={s} onPress={() => setRating(s)}>
              <Text style={{ fontSize: 44, opacity: s <= rating ? 1 : 0.25 }}>⭐</Text>
            </TouchableOpacity>
          ))}
        </View>
        {rating > 0 && <Text style={{ fontFamily: F.semi, color: C.orange, marginBottom: 16 }}>{RATING_LABELS[rating]}</Text>}

        <TextInput
          value={comment}
          onChangeText={setComment}
          placeholder="Ajouter un commentaire (optionnel)"
          placeholderTextColor={C.muted}
          multiline
          maxLength={250}
          style={{ width: '100%', backgroundColor: C.purpleMid, borderRadius: 12, padding: 14, color: C.white, fontFamily: F.regular, fontSize: 13, marginBottom: 8, minHeight: 80, borderWidth: 1, borderColor: C.purpleLight }}
        />
        <Text style={{ fontFamily: F.regular, color: C.muted, fontSize: 11, alignSelf: 'flex-end', marginBottom: 24 }}>{comment.length}/250</Text>
      </View>

      <Btn title={submitting ? 'Envoi...' : 'Terminer'} onPress={handleSubmit} variant="orange" disabled={submitting} />
      <TouchableOpacity onPress={handleSkip} style={{ marginTop: 12, alignItems: 'center' }}>
        <Text style={{ fontFamily: F.regular, color: C.muted, fontSize: 13 }}>Passer</Text>
      </TouchableOpacity>
    </SafeAreaView>
    </TouchableWithoutFeedback>
  );
}
