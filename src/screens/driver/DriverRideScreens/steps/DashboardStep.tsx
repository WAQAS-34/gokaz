import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  StyleSheet,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Card, GokazLogo } from "@/components/ui";
import { BottomTab } from "@/components/shared/BottomTab";
import { C, F } from "@/constants/theme";
import { User, Ride } from "@/types";
import { formatDistance, formatDuration, formatPrice } from "@/utils/pricing";
import { logoutUser } from "@/services/firebase/authService";
import { useAppStore } from "@/store/useAppStore";
import { LinearGradient } from "expo-linear-gradient";

function CountdownCircle({ seconds }: { seconds: number }) {
  const [count, setCount] = React.useState(seconds);
  React.useEffect(() => {
    if (count <= 0) return;
    const t = setTimeout(() => setCount((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [count]);
  return (
    <View style={rs.countdown}>
      <Text style={rs.countdownText}>{count}s</Text>
    </View>
  );
}

function RideCard({ ride, onAccept }: { ride: Ride; onAccept: () => void }) {
  return (
    <View style={rs.card}>
      {/* Top row */}
      <View style={rs.topRow}>
        <View style={rs.timeBadge}>
          <Ionicons name="time-outline" size={12} color={C.orange} />
          <Text style={rs.timeBadgeText}>{ride.durationMin} min</Text>
        </View>
        <Text style={rs.price}>{formatPrice(ride.price)}</Text>
      </View>

      {/* Locations */}
      <View style={rs.locationRow}>
        <Ionicons name="location" size={18} color={C.purple} />
        <Text style={rs.locationText} numberOfLines={1}>
          {ride.pickup.address}
        </Text>
      </View>
      <View style={rs.locationRow}>
        <Ionicons name="location" size={18} color={C.orange} />
        <Text style={rs.locationText} numberOfLines={1}>
          {ride.destination.address}
        </Text>
      </View>

      {/* Stats */}
      <View style={rs.statsRow}>
        <View style={rs.stat}>
          <Text style={rs.statValue}>{formatDistance(ride.distanceKm)}</Text>
          <Text style={rs.statLabel}>Distance</Text>
        </View>
        <View style={rs.stat}>
          <Text style={rs.statValue}>{formatDuration(ride.durationMin)}</Text>
          <Text style={rs.statLabel}>Durée</Text>
        </View>
      </View>

      {/* Actions */}
      <View style={rs.actionsRow}>
        <TouchableOpacity style={rs.refuseBtn}>
          <Text style={rs.refuseBtnText}>Refuser</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onAccept}
          style={{ ...rs.refuseBtn, backgroundColor: C.purple }}
          activeOpacity={0.85}
        >
          <Text style={rs.acceptBtnText}>Accepter</Text>
        </TouchableOpacity>
        <CountdownCircle seconds={15} />
      </View>
    </View>
  );
}

const rs = StyleSheet.create({
  card: {
    backgroundColor: C.white,
    borderRadius: 10,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
    borderWidth: 1,
    borderColor: C.lightGray,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  timeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FFF3E6",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  timeBadgeText: { fontFamily: F.semi, color: C.orange, fontSize: 12 },
  price: { fontFamily: F.semi, color: C.navy, fontSize: 17 },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  locationText: { fontFamily: F.regular, color: C.navy, fontSize: 14, flex: 1 },
  divider: { height: 1, backgroundColor: C.lightGray, marginVertical: 12 },
  statsRow: { flexDirection: "row", gap: 32, marginBottom: 16 },
  stat: { gap: 2 },
  statValue: { fontFamily: F.regular, color: C.navy, fontSize: 14 },
  statLabel: { fontFamily: F.regular, color: C.gray, fontSize: 12 },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    justifyContent: "space-between",
  },
  refuseBtn: {
    paddingVertical: 10,
    borderRadius: 10,
    width: "40%",
    borderWidth: 1,
    borderColor: C.purple,
    alignItems: "center",
    justifyContent: "center",
  },
  refuseBtnText: { fontFamily: F.semi, color: C.purple, fontSize: 14 },
  acceptBtn: {
    flex: 1.4,
    height: 46,
    borderRadius: 12,
    backgroundColor: C.purple,
    alignItems: "center",
    justifyContent: "center",
  },
  acceptBtnText: { fontFamily: F.semi, color: C.white, fontSize: 14 },
  countdown: {
    width: 43,
    height: 43,
    borderRadius: 43,
    borderWidth: 1,
    borderColor: C.purple,
    alignItems: "center",
    justifyContent: "center",
  },
  countdownText: { fontFamily: F.semi, color: C.purple, fontSize: 13 },
});

interface Props {
  user: User | null;
  online: boolean;
  onToggle: () => void;
  availableRides: Ride[];
  onSelectRide: (ride: Ride) => void;
  onNavigate: (screen: string) => void;
}

export function DashboardStep({
  user,
  online,
  onToggle,
  availableRides,
  onSelectRide,
  onNavigate,
}: Props) {
  const logout = useAppStore((s) => s.logout);

  async function handleLogout() {
    await logoutUser();
    logout();
  }

  const initial = user?.name?.[0]?.toUpperCase() || "?";

  const DUMMY_RIDES: Ride[] = [
    {
      id: "1",
      clientId: "client_001",
      status: "searching",
      pickup: { address: "Rue Frébault", lat: 16.2413, lng: -61.5337 },
      destination: {
        address: "Avenue de l'Europe",
        lat: 16.2697,
        lng: -61.5119,
      },
      distanceKm: 4.2,
      durationMin: 11,
      vehicleType: "standard",
      price: 13.56,
      paymentMethod: "card",
      paymentStatus: "pending",
      createdAt: new Date(),
    },
    {
      id: "2",
      clientId: "client_002",
      status: "searching",
      pickup: { address: "Place de la Victoire,", lat: 16.2378, lng: -61.5355 },
      destination: {
        address: "Centre commercial",
        lat: 16.2603,
        lng: -61.5741,
      },
      distanceKm: 7.8,
      durationMin: 19,
      vehicleType: "comfort",
      price: 24.84,
      paymentMethod: "cash",
      paymentStatus: "pending",
      createdAt: new Date(),
    },
    {
      id: "3",
      clientId: "client_003",
      status: "searching",
      pickup: { address: "Aéroport Pôle ", lat: 16.2653, lng: -61.5272 },
      destination: { address: "Gosier Centre, ", lat: 16.2032, lng: -61.4993 },
      distanceKm: 12.1,
      durationMin: 26,
      vehicleType: "xl",
      price: 52.17,
      paymentMethod: "card",
      paymentStatus: "pending",
      createdAt: new Date(),
    },
  ];

  const availableRidese =
    availableRides.length > 0 ? availableRides : DUMMY_RIDES;

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />

      {/* ── Top white header ── */}
      <SafeAreaView edges={["top"]} style={{ backgroundColor: C.white }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 16,
            paddingVertical: 12,
          }}
        >
          {/* Hamburger */}
          <TouchableOpacity
            style={{
              width: 36,
              height: 36,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="menu" size={26} color={C.navy} />
          </TouchableOpacity>

          {/* Logo + subtitle */}
          <View style={{ flex: 1, alignItems: "center" }}>
            <GokazLogo size={22} />
            <Text
              style={{
                fontFamily: F.semi,
                color: C.orange,
                fontSize: 11,
                marginTop: 1,
              }}
            >
              Covoiturage
            </Text>
          </View>

          {/* Bell + avatar */}
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View style={{ position: "relative" }}>
              <Ionicons name="notifications-outline" size={24} color={C.navy} />
              <View
                style={{
                  position: "absolute",
                  top: -4,
                  right: -4,
                  width: 16,
                  height: 16,
                  borderRadius: 8,
                  backgroundColor: C.orange,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{ fontFamily: F.bold, color: C.white, fontSize: 9 }}
                >
                  2
                </Text>
              </View>
            </View>
            <View
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: "#EEEAF5",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{ fontFamily: F.bold, color: C.purple, fontSize: 15 }}
              >
                {initial}
              </Text>
            </View>
          </View>
        </View>
      </SafeAreaView>

      <LinearGradient
        colors={["#6C1DC7", "#1E0B50"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={s.profileCard}
      >
        <View style={{ gap: 2 }}>
          <Text style={{ fontFamily: F.regular, color: C.white, fontSize: 12 }}>
            Bonjour,
          </Text>
          <Text style={{ fontFamily: F.bold, color: C.white, fontSize: 17 }}>
            {user?.name?.split(" ")[0] || "Chauffeur"}
          </Text>
          <Text style={{ fontFamily: F.semi, color: C.warning, fontSize: 15 }}>
            ⭐ {user?.rating?.toFixed(1) ?? "5.0"}
          </Text>
        </View>

        <Card
          style={{
            borderRadius: 10,
            backgroundColor: C.purpleDark + "20",
            borderWidth: -1,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 8,
            }}
          >
            <View>
              <Text
                style={{ fontFamily: F.regular, color: C.muted, fontSize: 12 }}
              >
                Statut actuel
              </Text>
              <Text
                style={{
                  fontFamily: F.bold,
                  color: online ? C.success : C.white,
                  fontSize: 16,
                }}
              >
                {online ? "En ligne" : "Hors ligne"}
              </Text>
            </View>
            <TouchableOpacity
              onPress={onToggle}
              style={{
                width: 56,
                height: 28,
                borderRadius: 15,
                backgroundColor: online ? C.success : C.grayCard + "10",
                justifyContent: "center",
                paddingHorizontal: 3,
                alignItems: online ? "flex-end" : "flex-start",
              }}
            >
              <View
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 12,
                  backgroundColor: C.white,
                }}
              />
            </TouchableOpacity>
          </View>
          <Text style={{ fontFamily: F.regular, color: C.muted, fontSize: 12 }}>
            {online
              ? "Vous êtes disponible pour recevoir des courses."
              : "Activez votre statut pour recevoir des courses."}
          </Text>
        </Card>

        {/* {online && availableRides.length === 0 && (
          <Card style={{ alignItems: "center" }}>
            <Text
              style={{
                fontFamily: F.regular,
                color: C.muted,
                fontSize: 13,
                paddingVertical: 8,
              }}
            >
              En attente de courses...
            </Text>
          </Card>
        )} */}
        {/* <Btn title="Se mettre en ligne" onPress={onToggle} variant="orange" style={{ marginTop: 8 }} /> */}

        <TouchableOpacity
          onPress={onToggle}
          activeOpacity={0.85}
          style={{
            height: 48,
            borderRadius: 12,
            backgroundColor: C.white,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              backgroundColor: online ? C.success + "30" : C.orange,
              height: "100%",
            }}
          >
            <View
              style={{
                width: online ? 20 : 28,
                height: online ? 20 : 28,
                borderRadius: 999,
                backgroundColor: online ? C.success : C.white,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons
                name={online ? "checkmark" : "play"}
                size={online ? 15 : 13}
                color={online ? C.white : C.orange}
              />
            </View>
            <Text
              style={{
                fontFamily: F.bold,
                fontSize: 15,
                color: online ? C.success : C.white,
              }}
            >
              {!online ? "Se mettre en ligne" : "En ligne"}
            </Text>
          </View>
        </TouchableOpacity>
      </LinearGradient>

      {/* ── Existing dark header ── */}
      {/* <SafeAreaView style={{ backgroundColor: C.purpleDark }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: C.purple, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: F.black, color: C.white, fontSize: 20 }}>{user?.name?.[0]?.toUpperCase() || 'J'}</Text>
            </View>
            <View>
              <Text style={{ fontFamily: F.regular, color: C.muted, fontSize: 11 }}>Bonjour,</Text>
              <Text style={{ fontFamily: F.bold, color: C.white, fontSize: 16 }}>{user?.name?.split(' ')[0] || 'Chauffeur'}</Text>
              <Text style={{ fontFamily: F.semi, color: C.orange, fontSize: 12 }}>⭐ {user?.rating?.toFixed(1) ?? '5.0'}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: C.purpleMid, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 16 }}>🔔</Text>
            </View>
            <TouchableOpacity onPress={handleLogout} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: C.purpleMid, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 16 }}>🚪</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView> */}

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16,paddingBottom:16 }}>
        <>
          {online && availableRidese.length > 0 ? (
            <View style={s.ridesSection}>
              <View style={s.ridesSectionHeader}>
                <Text style={s.ridesSectionTitle}>Trajets disponibles</Text>
                <TouchableOpacity>
                  <Ionicons name="options-outline" size={22} color={C.purple} />
                </TouchableOpacity>
              </View>
             
                <View style={{gap:12}}>
                   {availableRidese.map((ride) => (
                   <RideCard
                  key={ride.id}
                  ride={ride}
                  onAccept={() => onSelectRide(ride)}
                />
                   ))}
                  </View>
               
           
            </View>
          ) : (
            <View
              style={{
                backgroundColor: C.white,
                borderRadius: 10,
                padding: 24,
                alignItems: "center",
                marginBottom: 12,
                borderWidth: 1,
                borderColor: C.lightGray,
              }}
            >
              <Image
                source={require("@/assets/images/empty_rides.jpeg")}
                style={{ width: 200, height: 160, marginTop: -20 }}
                resizeMode="contain"
              />
              <Text
                style={{
                  fontFamily: F.semi,
                  color: C.navy,
                  fontSize: 18,
                  textAlign: "center",
                  marginBottom: 5,
                  marginTop: -30,
                }}
              >
                Vous êtes hors ligne
              </Text>
              <Text
                style={{
                  fontFamily: F.regular,
                  color: C.gray,
                  fontSize: 13,
                  textAlign: "center",
                  lineHeight: 20,
                  marginBottom: 10,
                }}
              >
                {
                  "Passez en ligne pour voir les trajets disponibles\net commencer à gagner."
                }
              </Text>
              <TouchableOpacity
                onPress={onToggle}
                activeOpacity={0.85}
                style={{
                  width: "100%",
                  height: 48,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: C.purple,
                  backgroundColor: C.white,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                }}
              >
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    backgroundColor: C.purple,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="play" size={13} color={C.white} />
                </View>
                <Text
                  style={{ fontFamily: F.bold, color: C.purple, fontSize: 15 }}
                >
                  Se mettre en ligne
                </Text>
              </TouchableOpacity>
            </View>
          )}
          {/* Offline empty state card */}

          {/* Promo earn card */}
          <View style={s.rideCard}>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontFamily: F.bold,
                  color: C.navy,
                  fontSize: 15,
                  marginBottom: 6,
                }}
              >
                Gagnez plus avec GOKAZ
              </Text>
              <Text
                style={{
                  fontFamily: F.regular,
                  color: C.slateText,
                  fontSize: 12,
                  lineHeight: 18,
                }}
              >
                {
                  "Plus vous acceptez de trajets,\nplus vous augmentez vos revenus !"
                }
              </Text>
            </View>
            <Image
              source={require("@/assets/images/earn_more_ride.png")}
              style={{ width: 110, height: 90, marginRight: -8 }}
              resizeMode="contain"
            />
          </View>
        </>
      </ScrollView>

      <BottomTab active="home" onNavigate={onNavigate} isDriver />
    </View>
  );
}
const s = StyleSheet.create({
  ridesSection: { marginBottom: 16 },
  ridesSectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
 shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
    backgroundColor: C.white,
    borderRadius: 10,
    paddingHorizontal: 18,
    marginBottom: 12,
    paddingVertical:10,
    borderWidth: 1,
    borderColor: C.lightGray,
  },
  ridesSectionTitle: { fontFamily: F.semi, color: C.navy, fontSize: 14 },
  profileCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 10,
    paddingVertical: 15,
    paddingHorizontal: 13,
    gap: 10,
  },

  rideCard: {
    height: 100,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#F0E4FF",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    position: "relative",
  },
});
