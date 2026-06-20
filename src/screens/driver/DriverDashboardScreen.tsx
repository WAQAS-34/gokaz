import React, { useState, useEffect, useRef } from "react";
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
import { BottomTab } from "@/components/shared/BottomTab";
import { C, F } from "@/constants/theme";
import { User, Ride } from "@/types";
import {
  formatDate,
  formatDistance,
  formatDuration,
  formatPrice,
} from "@/utils/pricing";
import { useAppStore } from "@/store/useAppStore";
import { PLATFORM_FEE_PERCENT } from "@/constants/business";
import {
  updateDriverOnlineStatus,
  updateDriverLocation,
  getCurrentUserProfile,
  getDriverProfile,
} from "@/services/firebase/authService";
import {
  getPendingRidesForDriver,
  getDriverCompletedRidesToday,
} from "@/services/firebase/rideService";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";
import { GokazLogo } from "@/components/ui";
import { LinearGradient } from "expo-linear-gradient";



interface Props {
  onNavigate: (screen: string) => void;
  user: User | null;
}


export function DriverDashboardScreen({ onNavigate, user }: Props) {
  const driver = useAppStore((s) => s.driver);
  const availableRides = useAppStore((s) => s.availableRides);
  const setAvailableRides = useAppStore((s) => s.setAvailableRides);
  const setDriverLocation = useAppStore((s) => s.setDriverLocation);
  const setUser = useAppStore((s) => s.setUser);
  const setDriver = useAppStore((s) => s.setDriver);

  const [online, setOnline] = useState(driver?.isOnline ?? false);
  const [completedRidesToday, setCompletedRidesToday] = useState<Ride[]>([]);

  useEffect(() => {
    if (!user) return;
    getCurrentUserProfile(user.id).then((updated) => {
      if (updated) setUser(updated);
    });
    getDriverProfile(user.id).then((updated) => {
      if (updated) setDriver(updated);
    });
    getDriverCompletedRidesToday(user.id)
      .then(setCompletedRidesToday)
      .catch(() => {});
  }, []);

  const ridesIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const locationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null,
  );
  const locationRef = useRef<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (!user || !driver) return;

    updateDriverOnlineStatus(user.id, online).catch(() => {});

    if (online) {
      const writeLocation = async () => {
        try {
          const { status } = await Location.requestForegroundPermissionsAsync();
          if (status !== "granted") return;
          console.log("Location.Accuracy.Balanced", Location.Accuracy.Balanced);
          const pos = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          locationRef.current = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setDriverLocation(locationRef.current);
          await updateDriverLocation(user.id, locationRef.current);
        } catch {}
      };

      const pollRides = async () => {
        const loc = locationRef.current;
        if (!loc) return;
        try {
          const rides = await getPendingRidesForDriver(
            driver.vehicle.type,
            loc,
          );
          console.log("ckdnkdncdk", rides, driver.vehicle.type, loc);
          setAvailableRides(rides);
        } catch {}
      };

      writeLocation().then(pollRides);
      ridesIntervalRef.current = setInterval(pollRides, 5000);
      locationIntervalRef.current = setInterval(writeLocation, 10000);
    } else {
      if (ridesIntervalRef.current) {
        clearInterval(ridesIntervalRef.current);
        ridesIntervalRef.current = null;
      }
      if (locationIntervalRef.current) {
        clearInterval(locationIntervalRef.current);
        locationIntervalRef.current = null;
      }
      setAvailableRides([]);
    }

    return () => {
      if (ridesIntervalRef.current) clearInterval(ridesIntervalRef.current);
      if (locationIntervalRef.current)
        clearInterval(locationIntervalRef.current);
    };
  }, [online]);

  const todayCount = completedRidesToday.length;
  const todayEarnings = completedRidesToday.reduce(
    (sum, r) => sum + r.price * (1 - PLATFORM_FEE_PERCENT),
    0,
  );
  const rating = driver?.rating;

  function CountdownCircle({ seconds }: { seconds: number }) {
    const [count, setCount] = React.useState(seconds);
    React.useEffect(() => {
      if (count <= 0) return;
      const t = setTimeout(() => setCount((c) => c - 1), 1000);
      return () => clearTimeout(t);
    }, [count]);
    return (
      <View style={s.countdown}>
        <Text style={s.countdownText}>{count}s</Text>
      </View>
    );
  }

  function RideCard({ ride }: { ride: Ride }) {
    return (
      <View style={s.card}>
        {/* Top row */}
        <View style={s.topRow}>
          <View style={s.timeBadge}>
            <Ionicons name="time-outline" size={12} color={C.orange} />
            <Text style={s.timeBadgeText}>{ride.durationMin} min</Text>
          </View>
          <Text style={s.price}>{formatPrice(ride.price)}</Text>
        </View>

        {/* Locations */}
        <View style={s.locationRow}>
          <Ionicons name="location" size={18} color={C.purple} />
          <Text style={s.locationText} numberOfLines={1}>
            {ride.pickup.address}
          </Text>
        </View>
        <View style={s.locationRow}>
          <Ionicons name="location" size={18} color={C.orange} />
          <Text style={s.locationText} numberOfLines={1}>
            {ride.destination.address}
          </Text>
        </View>

        {/* Stats */}
        <View style={s.statsRow}>
          <View style={s.stat}>
            <Text style={s.statValue}>{formatDistance(ride.distanceKm)}</Text>
            <Text style={s.statLabel}>Distance</Text>
          </View>
          <View style={s.stat}>
            <Text style={s.statValue}>{formatDuration(ride.durationMin)}</Text>
            <Text style={s.statLabel}>Durée</Text>
          </View>
        </View>

        {/* Actions */}
        <View style={s.actionsRow}>
          <TouchableOpacity style={s.refuseBtn}>
            <Text style={s.refuseBtnText}>Refuser</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={()=>onNavigate('driverRide')}
            style={{ ...s.refuseBtn, backgroundColor: C.purple }}
            activeOpacity={0.85}
          >
            <Text style={s.acceptBtnText}>Accepter</Text>
          </TouchableOpacity>
          <CountdownCircle seconds={15} />
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />

      {/* <SafeAreaView edges={["top"]} style={{ backgroundColor: C.white }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 }}>
          <Text style={{ fontFamily: F.bold, color: TEXT_DARK, fontSize: 18 }}>Espace chauffeur</Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View>
              <TouchableOpacity
                style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: CARD, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 }}
              >
                <MaterialIcons name="notifications-none" size={22} color={TEXT_DARK} />
              </TouchableOpacity>
              <View style={{ position: 'absolute', top: -4, right: -4, width: 18, height: 18, borderRadius: 9, backgroundColor: C.orange, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.bold, color: C.white, fontSize: 10 }}>2</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => onNavigate('driverProfile')}
              style={{ width: 38, height: 38, borderRadius: 999, backgroundColor: CARD, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: C.purple }}
            >
              <Text style={{ fontFamily: F.black, color: C.purple, fontSize: 17 }}>
                {user?.name?.[0]?.toUpperCase() || '?'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView> */}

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
            <TouchableOpacity
              onPress={() => onNavigate("driverProfile")}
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
                {user?.name?.[0]?.toUpperCase() || "?"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
      <LinearGradient
        colors={["#6C1DC7", "#1E0B50"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={s.profileCard}
      >
        <View >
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

        <View
          style={{
            borderRadius: 10,
            backgroundColor: C.purpleDark + "20",
            borderWidth: -1,
            padding:10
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
              onPress={() => {
                const next = !online;
                setOnline(next);
                if (driver) setDriver({ ...driver, isOnline: next });
              }}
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
        </View>

      

        <TouchableOpacity
          onPress={() => {
            const next = !online;
            setOnline(next);
            if (driver) setDriver({ ...driver, isOnline: next });
          }}
          activeOpacity={0.85}
          style={{
            height: 42,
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
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16,paddingBottom:20 }}>
        <>
          {online && availableRides.length > 0 ? (
            <View style={s.ridesSection}>
              <View style={s.ridesSectionHeader}>
                <Text style={s.ridesSectionTitle}>Trajets disponibles</Text>
                <TouchableOpacity>
                  <Ionicons name="options-outline" size={22} color={C.purple} />
                </TouchableOpacity>
              </View>

              <View style={{ gap: 12 }}>
                {availableRides.map((ride) => (
                  <RideCard
                    key={ride.id}
                    ride={ride}
                    
                    // onAccept={() => onSelectRide(ride)}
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
                style={{ width: 200, height: 100, marginTop: -20, }}
                resizeMode="contain"
              />
              <Text
                style={{
                  fontFamily: F.semi,
                  color: C.navy,
                  fontSize: 18,
                  textAlign: "center",
                  marginBottom: 5,
                  // marginTop: -30,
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
                  "Passez en ligne pour voir les trajets disponibles et commencer à gagner."
                }
              </Text>
              <TouchableOpacity
                onPress={() => {
                  const next = !online;
                  setOnline(next);
                  if (driver) setDriver({ ...driver, isOnline: next });
                }}
                activeOpacity={0.85}
                style={{
                  width: "100%",
                  height: 43,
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

          {online && availableRides.length > 0 && (
            <TouchableOpacity style={s.otherRidesBtn} activeOpacity={0.7}>
              <Ionicons name="search" size={18} color={C.purple} />
              <Text style={s.otherRidesBtnText}>Voir d'autres trajets</Text>
              <Ionicons name="chevron-forward" size={18} color={C.purple} />
            </TouchableOpacity>
          )}

          {/* Promo earn card */}
          <View style={s.rideCard}>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontFamily: F.bold,
                  color: C.navy,
                  fontSize: 15,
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
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: C.lightGray,
  },
  ridesSectionTitle: { fontFamily: F.semi, color: C.navy, fontSize: 14 },
  otherRidesBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: C.purple + "55",
    backgroundColor: C.purple + "0D",
    marginBottom: 12,
  },
  otherRidesBtnText: { fontFamily: F.semi, color: C.purple, fontSize: 14 },
  profileCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 10,
    paddingVertical: 15,
    paddingHorizontal: 13,
    gap: 5,
  },

  rideCard: {
    height: 90,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#F0E4FF",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    position: "relative",
  },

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
