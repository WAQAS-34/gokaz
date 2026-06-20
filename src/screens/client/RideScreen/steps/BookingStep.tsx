import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Btn } from "@/components/ui";
import { BottomTab } from "@/components/shared/BottomTab";
import { MapView } from "@/components/MapView/MapView"; // swap to '@/components/MapView/MapView.mock' to mock map
import { AddressAutocomplete } from "@/components/MapView/AddressAutocomplete";
import { C, F } from "@/constants/theme";
import { IMG } from "@/constants/images";
import { SearchSuggestion, reverseGeocode } from "@/services/mapbox";
import { useRoute } from "@/hooks/useMapbox";
import { calculatePrice, formatPrice } from "@/utils/pricing";
import { PRICE_MINIMUM } from "@/constants/business";
import { VEHICLE_OPTIONS, PAYMENT_OPTIONS } from "../mocks/rideOptions";
import * as Location from "expo-location";

export interface TripResult {
  distanceKm: number;
  durationMin: number;
  price: number;
  pickupCoords: [number, number];
  destinationCoords: [number, number];
  pickupAddress: string;
  destinationAddress: string;
}

interface Props {
  result: TripResult | null;
  selectedOption: number;
  payment: "card" | "cash";
  onResult: (r: TripResult | null) => void;
  onSelectOption: (i: number) => void;
  onSelectPayment: (k: "card" | "cash") => void;
  onSearchDrivers: () => void;
  onNavigate: (screen: string) => void;
}

export function BookingStep({
  result,
  selectedOption,
  payment,
  onResult,
  onSelectOption,
  onSelectPayment,
  onSearchDrivers,
  onNavigate,
}: Props) {
  const [pickup, setPickup] = useState<SearchSuggestion | null>(null);
  const [destination, setDestination] = useState<SearchSuggestion | null>(null);
  const [clientCoords, setClientCoords] = useState<[number, number] | null>(
    null,
  );
  const { route, isRouting, fetchRoute, clearRoute } = useRoute();

  // Prefill pickup with current position on mount
  useEffect(() => {
    async function prefillPickup() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") return;
        const loc = await Location.getCurrentPositionAsync({});
             const coords: [number, number] = [loc.coords.longitude, loc.coords.latitude];

        setClientCoords(coords);
        const address = await reverseGeocode(
          loc.coords.longitude,
          loc.coords.latitude,
        );
        if (!address) return;
        setPickup({
          mapbox_id: "user-location",
          name: address,
          full_address: address,
          coordinates: coords,
        });
      } catch {}
    }
    prefillPickup();
  }, []);

  function handleClearPickup() {
    setPickup(null);
    onResult(null);
    clearRoute();
  }

  function handleClearDestination() {
    setDestination(null);
    onResult(null);
    clearRoute();
  }

  async function handleGetPrice() {
    if (!pickup?.coordinates || !destination?.coordinates) {
      Alert.alert("Erreur", "Sélectionnez les deux adresses");
      return;
    }
    const routeResult = await fetchRoute(
      pickup.coordinates,
      destination.coordinates,
    );
    if (!routeResult) return;
    onResult({
      distanceKm: routeResult.distanceKm,
      durationMin: routeResult.durationMin,
      price: calculatePrice(routeResult.distanceKm),
      pickupCoords: pickup.coordinates,
      destinationCoords: destination.coordinates,
      pickupAddress: pickup.full_address ?? pickup.name ?? "",
      destinationAddress: destination.full_address ?? destination.name ?? "",
    });
  }

  const markers = [
    pickup?.coordinates && {
      id: "pickup",
      coordinates: pickup.coordinates,
      color: C.purple,
    },
    destination?.coordinates && {
      id: "destination",
      coordinates: destination.coordinates,
      color: C.orange,
    },
  ].filter(Boolean) as {
    id: string;
    coordinates: [number, number];
    color: string;
  }[];

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <SafeAreaView style={{ backgroundColor: C.purpleDark }}>
        <View
          style={{ flexDirection: "row", alignItems: "center", padding: 16 }}
        >
          <TouchableOpacity
            onPress={() => onNavigate("home")}
            hitSlop={20}
            style={{ marginRight: 12 }}
          >
            <Ionicons name="arrow-back" size={22} color={C.white} />
          </TouchableOpacity>
          <Text style={{ fontFamily: F.bold, color: C.white, fontSize: 18 }}>
            Réservation
          </Text>
        </View>
      </SafeAreaView>

      <View
        style={{
          flex: 1,
          backgroundColor: C.white,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          marginTop: -10,
        }}
      >
        <ScrollView
          contentContainerStyle={{
            padding: 16,

            backgroundColor: C.white,
          }}
          style={{
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
          }}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Address inputs ── */}
          {/* ── Address inputs ── */}
          <View style={s.addressCard}>
            {/* Left: ring dots + dashed connector */}
            <View style={s.dotsCol}>
              <View style={[s.dot, { backgroundColor: C.purple }]}>
                <View style={s.dotInner} />
              </View>
              <View style={s.dash}>
                {Array.from({ length: 7 }).map((_, i) => (
                  <View key={i} style={s.dashDot} />
                ))}
              </View>
              <View style={[s.dot, { backgroundColor: C.orange }]}>
                <View style={s.dotInner} />
              </View>
            </View>
            {/* Inputs */}
            <View style={s.inputsCol}>
              <AddressAutocomplete
                label="Départ"
                dotColor={C.purple}
                value={pickup?.full_address ?? ""}
                proximity={clientCoords ?? undefined}
                onSelect={setPickup}
                onClear={handleClearPickup}
              />
              <View style={s.inputGap} />
              <AddressAutocomplete
                label="Arrivée"
                dotColor={C.orange}
                value={destination?.full_address ?? ""}
                proximity={clientCoords ?? undefined}
                onSelect={setDestination}
                onClear={handleClearDestination}
              />
            </View>
          </View>

          {/* ── Map ── */}
          <MapView
            route={route?.geometry}
            markers={markers}
            style={{ marginBottom: 16,borderRadius:10 }}
          />

          {!result ? (
            <Btn
              title={isRouting ? "Calcul en cours..." : "Voir le prix"}
              onPress={handleGetPrice}
              variant="orange"
              disabled={isRouting || !pickup || !destination}
            />
          ) : (
            <View>
              <Text style={s.sectionTitle}>Option disponible</Text>

              {/* ── Vehicle options ── */}
              {VEHICLE_OPTIONS(result.distanceKm).map((opt, i) => {
                const isMin = opt.price === PRICE_MINIMUM;
                return (
                  <TouchableOpacity
                    key={opt.name}
                    onPress={() => onSelectOption(i)}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      backgroundColor:
                        selectedOption === i ? "#F0EBFF" : "#fafafa",
                      borderRadius: 10,
                      padding: 10,
                      marginBottom: 10,
                      borderWidth: selectedOption === i ? 1.5 : 1,
                      borderColor: selectedOption === i ? C.purple : "#eee",
                    }}
                  >
                    <Image
                      source={IMG.car}
                      style={{ width: 60, height: 40, marginRight: 15 }}
                    />
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontFamily: F.bold,
                          color: "#333",
                          fontSize: 12,
                        }}
                      >
                        {opt.name}
                      </Text>
                      <Text
                        style={{
                          fontFamily: F.regular,
                          color: "#888",
                          fontSize: 10,
                        }}
                      >
                        {opt.desc}
                      </Text>
                      {isMin && (
                        <View
                          style={{
                            marginTop: 4,
                            alignSelf: "flex-start",
                            backgroundColor: "#FFF3E0",
                            borderRadius: 6,
                            paddingHorizontal: 6,
                            paddingVertical: 2,
                          }}
                        >
                          <Text
                            style={{
                              fontFamily: F.semi,
                              color: "#E65100",
                              fontSize: 10,
                            }}
                          >
                            Prix minimum
                          </Text>
                        </View>
                      )}
                    </View>
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: F.bold,
                          color: C.purple,
                          fontSize: 12,
                        }}
                      >
                        {formatPrice(opt.price)}
                      </Text>
                      {selectedOption === i && (
                        <View
                          style={{
                            width: 18,
                            height: 18,
                            borderRadius: 18,
                            backgroundColor: C.purple,
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Text style={{ color: C.white, fontSize: 12 }}>
                            ✓
                          </Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}

              {/* ── Payment selector ── */}
              <Text
                style={{
                  fontFamily: F.bold,
                  color: "#333",
                  fontSize: 15,
                  marginBottom: 12,
                }}
              >
                Type de paiement
              </Text>
              <View style={{ flexDirection: "row", gap: 12, marginBottom: 16 }}>
                {PAYMENT_OPTIONS.map((p) => (
                  <TouchableOpacity
                    key={p.k}
                    onPress={() => onSelectPayment(p.k)}
                    style={{
                      flex: 1,
                      padding: 10,
                      borderRadius: 10,
                      backgroundColor: payment === p.k ? "#F0EBFF" : "#fafafa",
                      borderWidth: payment === p.k ? 1.5 : 1,
                      borderColor: payment === p.k ? C.purple : "#eee",
                      alignItems: "center",
                      flexDirection: "row",
                      justifyContent: "space-between",
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <Text style={{ fontSize: 20, marginBottom: 4 }}>
                        {p.icon}
                      </Text>
                      <View>
                        <Text
                          style={{
                            fontFamily: F.semi,
                            color: payment === p.k ? C.purple : "#555",
                            fontSize: 10,
                          }}
                        >
                          {p.label}
                        </Text>
                        <Text
                          style={{
                            fontFamily: F.semi,
                            color: "#888",
                            fontSize: 8,
                          }}
                        >
                          {p.sub}
                        </Text>
                      </View>
                    </View>

                    <View
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: 18,
                        backgroundColor:
                          payment === p.k ? C.purple : "transparent",
                        alignItems: "center",
                        justifyContent: "center",
                        borderWidth: payment === p.k ? -1 : 1.5,
                        borderColor: "#eee",
                      }}
                    >
                      <Text style={{ color: C.white, fontSize: 10 }}>✓</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>

              {/* ── Trip summary ── */}
              <View
                style={{
                  backgroundColor: "#F5F3FF",
                  borderRadius: 10,
                  padding: 14,
                  marginBottom: 20,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 30,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <Ionicons
                      name="git-network-outline"
                      size={23}
                      color={C.purple}
                    />
                    <View>
                      <Text
                        style={{ fontFamily: F.semi, color: C.grayText,fontSize:12 }}
                      >
                        Distance
                      </Text>
                      <Text style={{ fontFamily: F.semi, color: C.black,fontSize:12 }}>
                        {result.distanceKm} km
                      </Text>
                    </View>
                  </View>
                <View style={s.summaryDivider} />

                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <Ionicons name="time-outline" size={23} color={C.purple} />
                    <View>
                      <Text
                        style={{ fontFamily: F.semi, color: C.grayText,fontSize:12 }}
                      >
                        Durée estimée
                      </Text>
                      <Text style={{ fontFamily: F.semi, color: C.black,fontSize:12 }}>
                        {result.durationMin} min
                      </Text>
                    </View>
                  </View>
                </View>
                {/* <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    marginBottom: 8,
                  }}
                >
                  <Text style={{ fontFamily: F.regular, color: C.grayText }}>
                    Distance
                  </Text>
                  <Text style={{ fontFamily: F.bold, color: "#333" }}>
                    {result.distanceKm} km
                  </Text>
                </View> */}
                {/* <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                  }}
                >
                  <Text style={{ fontFamily: F.regular, color: C.grayText }}>
                    Durée estimée
                  </Text>
                  <Text style={{ fontFamily: F.bold, color: "#333" }}>
                    {result.durationMin} min
                  </Text>
                </View> */}
              </View>

              <Btn
                title="Voir les chauffeurs"
                onPress={onSearchDrivers}
                variant="orange"
              />
            </View>
          )}
        </ScrollView>
      </View>

      <BottomTab active="rides" onNavigate={onNavigate} />
    </View>
  );
}
const s = StyleSheet.create({
  addressCard: {
    flexDirection: "row",
    backgroundColor: C.white,
    borderRadius: 10,
    padding: 10,
    marginBottom: 16,
    zIndex: 10,
    shadowColor: "#170A3D",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  dotsCol: {
    alignItems: "center",
    paddingTop: 35,
    paddingBottom: 16,
    marginRight: 12,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  dotInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.white,
  },
  dash: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-evenly",
    paddingVertical: 4,
  },
  dashDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: "#C8C8C8",
  },
  inputsCol: { flex: 1 },
  inputGap: { height: 14 },
  sectionTitle: {
    fontFamily: F.bold,
    color: C.navy,
    fontSize: 14,
    marginBottom: 10,
  },

   summaryDivider: {
    width: 1,
    backgroundColor: C.gray,
    marginVertical: 4,
    height: "80%",
  },
});
