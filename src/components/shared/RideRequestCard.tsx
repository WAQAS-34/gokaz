import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { MaterialIcons } from '@expo/vector-icons';
import { C, F } from '@/constants/theme';
import { RideWithProximity } from '@/types';
import { formatPrice, formatDistance, formatDuration } from '@/utils/pricing';

interface Props {
  ride: RideWithProximity;
  onPress: () => void;
}

export function RideRequestCard({ ride, onPress }: Props) {
  const [lineHeight, setLineHeight] = useState(0);

  const paymentLabel = ride.paymentMethod === 'card' ? 'Carte' : ride.paymentMethod === 'cash' ? 'Espèces' : null;

  const a11yLabel =
    `Course à ${ride.distanceToPickupMeters} mètres, ${ride.etaToPickupMinutes} minute${ride.etaToPickupMinutes > 1 ? 's' : ''}. ` +
    `Départ ${ride.pickup.address}, destination ${ride.destination.address}. ` +
    `Trajet ${ride.distanceKm.toFixed(1)} kilomètres, ${ride.durationMin} minutes. ` +
    `${formatPrice(ride.price)}.` +
    (paymentLabel ? ` Paiement ${paymentLabel.toLowerCase()}.` : '');

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={{
        backgroundColor: C.white,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: C.lightGray,
        padding: 16,
        minHeight: 44,
      }}
      accessibilityLabel={a11yLabel}
      accessibilityRole="button"
    >
      {/* Header: proximity pill + price */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <View style={{
          flexDirection: 'row', alignItems: 'center', gap: 5,
          backgroundColor: C.grayCard, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4,
        }}>
          <MaterialIcons name="directions-car" size={13} color={C.slateText} accessible={false} />
          <Text style={{ fontFamily: F.regular, color: C.slateText, fontSize: 12 }}>
            à {ride.distanceToPickupMeters} m · {ride.etaToPickupMinutes} min
          </Text>
        </View>
        <Text style={{ fontFamily: F.semi, color: C.navy, fontSize: 18 }}>
          {formatPrice(ride.price)}
        </Text>
      </View>

      {/* Route: pin track + addresses */}
      <View style={{ flexDirection: 'row', alignItems: 'stretch', marginBottom: 14 }}>
        {/* Pin track */}
        <View style={{ width: 20, alignItems: 'center', marginRight: 12 }}>
          <View
            style={{
              width: 9, height: 9, borderRadius: 4.5,
              borderWidth: 2, borderColor: C.purple, backgroundColor: 'transparent',
              marginTop: 4,
            }}
            accessible={false}
          />
          <View
            style={{ flex: 1, minHeight: 8 }}
            onLayout={(e) => setLineHeight(e.nativeEvent.layout.height)}
          >
            {lineHeight > 0 && (
              <Svg width={2} height={lineHeight}>
                <Line
                  x1="1" y1="0" x2="1" y2={lineHeight}
                  stroke={C.darkGray}
                  strokeWidth="1.5"
                  strokeDasharray="3,4"
                />
              </Svg>
            )}
          </View>
          <MaterialIcons name="place" size={18} color={C.orange} accessible={false} />
        </View>

        {/* Addresses */}
        <View style={{ flex: 1 }}>
          <View style={{ paddingBottom: 6 }}>
            <Text style={{ fontFamily: F.semi, color: C.navy, fontSize: 13 }} numberOfLines={1} ellipsizeMode="tail">
              {ride.pickup.address}
            </Text>
          </View>
          <View style={{ flex: 1, minHeight: 8 }} />
          <View style={{ paddingTop: 6 }}>
            <Text style={{ fontFamily: F.semi, color: C.navy, fontSize: 13 }} numberOfLines={1} ellipsizeMode="tail">
              {ride.destination.address}
            </Text>
          </View>
        </View>
      </View>

      {/* Divider */}
      <View style={{ height: 1, backgroundColor: C.lightGray, marginBottom: 12 }} />

      {/* Footer stats: trip distance · duration · payment */}
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginRight: 14 }}>
          <MaterialIcons name="route" size={15} color={C.slateText} accessible={false} />
          <Text style={{ fontFamily: F.regular, color: C.slateText, fontSize: 12 }}>
            {formatDistance(ride.distanceKm)}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <MaterialIcons name="access-time" size={15} color={C.slateText} accessible={false} />
          <Text style={{ fontFamily: F.regular, color: C.slateText, fontSize: 12 }}>
            {formatDuration(ride.durationMin)}
          </Text>
        </View>
        {paymentLabel && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto' }}>
            <MaterialIcons
              name={ride.paymentMethod === 'card' ? 'credit-card' : 'payments'}
              size={15}
              color={C.slateText}
              accessible={false}
            />
            <Text style={{ fontFamily: F.regular, color: C.slateText, fontSize: 12 }}>
              {paymentLabel}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}
