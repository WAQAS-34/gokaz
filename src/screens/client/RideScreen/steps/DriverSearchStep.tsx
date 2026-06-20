import React, { useEffect, useRef, useState } from "react";
import { View, Text, TouchableOpacity, Image, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { BottomTab } from "@/components/shared/BottomTab";
import { C, F } from "@/constants/theme";
import { IMG } from "@/constants/images";
import {
  createRide,
  listenToRide,
  updateRideStatus,
} from "@/services/firebase/rideService";
import { useAppStore } from "@/store/useAppStore";
import { Ride } from "@/types";

// Decorative dots placed on the outer (r=125) and middle (r=100) radar rings,
// centered at (125, 125) within the 250x250 outer circle.
const RADAR_DOTS: { top: number; left: number }[] = [
  { top: 16.75 - 7, left: 187.5 - 7 }, // outer ring, upper-right
  { top: 242.5 - 10, left: 82.25 - 7 }, // outer ring, lower-left
  { top: 90.8 - 7, left: 31 - 7 }, // middle ring, left
  { top: 175 - 7, left: 211.6 - 12 }, // middle ring, lower-right
];

interface RideData {
  clientId: string;
  pickup: { address: string; lat: number; lng: number };
  destination: { address: string; lat: number; lng: number };
  distanceKm: number;
  durationMin: number;
  vehicleType: Ride["vehicleType"];
  price: number;
  paymentMethod: Ride["paymentMethod"];
  paymentStatus: Ride["paymentStatus"];
  status: Ride["status"];
}

interface Props {
  rideData?: RideData;
  existingRideId?: string;
  onCancel: () => void;
  onDriverFound: (ride: Ride) => void;
  onNavigate: (screen: string) => void;
}

export function DriverSearchStep({
  rideData,
  existingRideId,
  onCancel,
  onDriverFound,
  onNavigate,
}: Props) {
  const setCurrentRide = useAppStore((s) => s.setCurrentRide);
  const rideIdRef = useRef<string | null>(existingRideId ?? null);
  const [dots, setDots] = useState("");

  useEffect(() => {
    let unsubRide: (() => void) | null = null;

    async function startSearch() {
      try {
        let rideId = existingRideId;
        if (!rideId) {
          rideId = await createRide(rideData!);
          // Persist in store so state survives navigation away and back
          setCurrentRide({
            id: rideId,
            ...rideData!,
            createdAt: new Date(),
          } as Ride);
        }
        rideIdRef.current = rideId;
        unsubRide = listenToRide(rideId, (ride) => {
          if (ride.status === "accepted") {
            unsubRide?.();
            onDriverFound(ride);
          } else if (ride.status === "cancelled") {
            unsubRide?.();
            onCancel();
          }
        });
      } catch {
        Alert.alert("Erreur", "Impossible de lancer la recherche. Réessayez.");
        onCancel();
      }
    }

    startSearch();
    return () => {
      unsubRide?.();
    };
  }, []);

  // Animated dots
  useEffect(() => {
    const interval = setInterval(() => {
      setDots((d) => (d.length >= 3 ? "" : d + "."));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  async function handleCancel() {
    const rideId = rideIdRef.current;
    if (rideId) {
      try {
        await updateRideStatus(rideId, "cancelled");
      } catch {}
    }
    onCancel();
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.purpleDark }}>
      <View style={{ flexDirection: "row", alignItems: "center", padding: 16 }}>
        <TouchableOpacity onPress={handleCancel} hitSlop={20}>
          <Ionicons name="arrow-back" size={22} color={C.white} />
        </TouchableOpacity>
        <Text
          style={{
            fontFamily: F.bold,
            color: C.white,
            fontSize: 18,
            marginLeft: 12,
          }}
        >
          Recherche
        </Text>
      </View>

      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
        }}
      >
        <View
          style={{
            width: 250,
            height: 250,
            borderRadius: 250,
            borderWidth: 2,
            borderColor: C.purple + "33",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {RADAR_DOTS.map((dot, i) => (
            <View
              key={i}
              style={{
                position: "absolute",
                top: dot.top,
                left: dot.left,
                width: 14,
                height: 14,
                borderRadius: 7,
                backgroundColor: C.purple + "40",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: C.white,
                }}
              />
            </View>
          ))}
          <View
            style={{
              width: 200,
              height: 200,
              borderRadius: 200,
              borderWidth: 2,
              borderColor: C.purple + "55",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <View
              style={{
                width: 150,
                height: 150,
                borderRadius: 150,
                borderWidth: 2,
                borderColor: C.purple + "55",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <View
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 50,
                  backgroundColor: C.purple + "22",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Image
                  source={IMG.car}
                  style={{ width: 80, height: 50 }}
                  resizeMode="contain"
                />
              </View>
            </View>
          </View>
        </View>

        <Text
          style={{
            fontFamily: F.bold,
            color: C.white,
            fontSize: 18,
            marginTop: 24,
            textAlign: "center",
          }}
        >
          {`Recherche d'un chauffeur\ndisponible${dots}`}
        </Text>
        <Text
          style={{
            fontFamily: F.regular,
            color: C.muted,
            fontSize: 13,
            marginTop: 8,
            marginBottom: 40,
            textAlign: "center",
          }}
        >
          Cela peut prendre quelques secondes
        </Text>

        <TouchableOpacity
          onPress={handleCancel}
          style={{
            height: 50,
            paddingHorizontal: 32,
            borderRadius: 12,
            borderWidth: 2,
            borderColor: C.orange,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontFamily: F.bold, color: C.orange }}>Annuler</Text>
        </TouchableOpacity>
      </View>

      <BottomTab active="rides" onNavigate={onNavigate} />
    </SafeAreaView>
  );
}
