import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Mapbox from "@rnmapbox/maps";

import { Ionicons } from "@expo/vector-icons";
import { Card } from "@/components/ui";
import { BottomTab } from "@/components/shared/BottomTab";
import { C, F } from "@/constants/theme";
import { IMG } from "@/constants/images";
import { listenToRide, listenToDriver } from "@/services/firebase/rideService";
import { useAppStore } from "@/store/useAppStore";
import { Ride, Driver } from "@/types";
import { getRoute } from "@/services/mapbox";
import { formatDistance, formatDuration } from "@/utils/pricing";

interface Props {
  ride: Ride;
  onRideCompleted: () => void;
  onNavigate: (screen: string) => void;
}

const STATUS_LABELS: Partial<Record<Ride["status"], string>> = {
  accepted: "Chauffeur en route",
  driver_arrived: "Chauffeur arrivé !",
  ongoing: "Course en cours",
  completed: "Course terminée",
};

const STATUS_INFO: Partial<Record<Ride["status"], string>> = {
  accepted:
    "Le chauffeur est en route. Vous serez notifié lorsqu'il arrivera à votre point de prise en charge.",
  driver_arrived:
    "Rendez-vous à votre point de prise en charge, votre chauffeur vous attend.",
  ongoing: "Vous êtes en route vers votre destination.",
};

const routeLineLayer: any = {
  id: "driverRouteLine",
  type: "line",
  paint: { "line-color": "#6C1DC7", "line-width": 4 },
  layout: { "line-cap": "round", "line-join": "round" },
};

export function DriverFoundStep({ ride, onRideCompleted, onNavigate }: Props) {
  const setCurrentRideInStore = useAppStore((s) => s.setCurrentRide);
  const [currentRide, setCurrentRide] = useState<Ride>(ride);
  const [driverData, setDriverData] = useState<Driver | null>(null);
  const [eta, setEta] = useState<{
    distanceKm: number;
    durationMin: number;
  } | null>(null);
  const [routeGeometry, setRouteGeometry] = useState<GeoJSON.LineString | null>(
    null,
  );
  const mapRef = useRef<any>(null);

  useEffect(() => {
    const unsub = listenToRide(ride.id, (updatedRide) => {
      setCurrentRide(updatedRide);
      setCurrentRideInStore(updatedRide);
      if (updatedRide.status === "completed") {
        unsub();
        onRideCompleted();
      }
    });
    return unsub;
  }, [ride.id]);

  useEffect(() => {
    if (!ride.driverId) return;
    const unsub = listenToDriver(ride.driverId, async (updatedDriver) => {
      setDriverData(updatedDriver);
      if (
        currentRide.status === "accepted" ||
        currentRide.status === "driver_arrived"
      ) {
        try {
          const route = await getRoute(
            [updatedDriver.location.lng, updatedDriver.location.lat],
            [ride.pickup.lng, ride.pickup.lat],
          );
          if (route) {
            setEta({
              distanceKm: route.distanceKm,
              durationMin: route.durationMin,
            });
            setRouteGeometry(route.geometry);
          }
        } catch {}
      }
    });
    return unsub;
  }, [ride.driverId, currentRide.status]);

  useEffect(() => {
    if (!routeGeometry || !mapRef.current) return;
    const coords = routeGeometry.coordinates as [number, number][];
    const lngs = coords.map((c) => c[0]);
    const lats = coords.map((c) => c[1]);
    mapRef.current.getMap().fitBounds(
      [
        [Math.min(...lngs), Math.min(...lats)],
        [Math.max(...lngs), Math.max(...lats)],
      ],
      { padding: 50, duration: 500 },
    );
  }, [routeGeometry]);

  const driverName = driverData?.name?.split(" ")[0] ?? "—";
  const vehicleLabel = driverData
    ? `${driverData.vehicle.brand} ${driverData.vehicle.model} • ${driverData.vehicle.plate}`
    : "—";
  const rating = driverData?.rating?.toFixed(1) ?? "—";
  const statusLabel = STATUS_LABELS[currentRide.status] ?? "Chauffeur en route";
  const statusInfo = STATUS_INFO[currentRide.status];

  const driverCoords: [number, number] | null = driverData?.location
    ? [driverData.location.lng, driverData.location.lat]
    : null;
  const nextStopCoords: [number, number] =
    currentRide.status === "ongoing"
      ? [ride.destination.lng, ride.destination.lat]
      : [ride.pickup.lng, ride.pickup.lat];

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />

      <SafeAreaView edges={["top"]} style={{ backgroundColor: C.white }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 16,
            paddingTop: 16,
          }}
        >
          <Text style={{ fontFamily: F.bold, color: C.black, fontSize: 18 }}>
            {statusLabel}
          </Text>
          <View
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              backgroundColor: C.purple + "15",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="shield-checkmark" size={20} color={C.purple} />
          </View>
        </View>
      </SafeAreaView>

        {currentRide.status === "driver_arrived" && (
          <View
            style={{
              backgroundColor: C.success + "33",
              borderWidth: 1,
              borderColor: C.success,
              marginHorizontal: 16,
              marginTop: 12,
              borderRadius: 12,
              padding: 12,
              alignItems: "center",
            }}
          >
            <Text
              style={{ fontFamily: F.bold, color: C.success, fontSize: 14 }}
            >
              Votre chauffeur est arrivé !
            </Text>
          </View>
        )}
        <View
          style={{
            height: 200,
            borderRadius: 14,
            overflow: "hidden",
            margin: 16,
          }}
        >
          <Mapbox.MapView style={{ flex: 1 }}>
            <Mapbox.Camera
              zoomLevel={12}
              centerCoordinate={[-79.3832, 43.6532]}
            />
          </Mapbox.MapView>
        </View>
      <ScrollView contentContainerStyle={{ padding: 16 }}>

        {/* <Map
              ref={mapRef}
              mapboxAccessToken={process.env.EXPO_PUBLIC_MAPBOX_TOKEN}
              mapStyle="mapbox://styles/mapbox/streets-v12"
              initialViewState={{ longitude:-61.5331, latitude: 16.2412, zoom: 8 }}
              style={{ width: '100%', height: '100%' }}
              // onLoad={handleMapLoad}
            > */}
        {/* {route && (
                <Source id="route" type="geojson" data={route}>
                  <Layer {...routeLayer} />
                </Source>
              )} */}

        {/* {pointFeatures.length > 0 && (
                <Source id="points" type="geojson" data={{ type: 'FeatureCollection', features: pointFeatures }}>
                  <Layer {...pointLayer} />
                </Source>
              )} */}
        {/* </Map> */}

        {/* <View style={{ height: 200, marginHorizontal: 16, marginTop: 16, borderRadius: 20, overflow: 'hidden', marginBottom: 16 }}>
        <Map
          ref={mapRef}
          mapboxAccessToken={process.env.EXPO_PUBLIC_MAPBOX_TOKEN}
          mapStyle="mapbox://styles/mapbox/light-v11"
          initialViewState={{ longitude: nextStopCoords[0], latitude: nextStopCoords[1], zoom: 13 }}
          style={{ width: '100%', height: '100%' }}
          attributionControl={false}
        >
          {routeGeometry && (
            <Source id="driverRoute" type="geojson" data={routeGeometry}>
              <Layer {...routeLineLayer} />
            </Source>
          )}

          {driverCoords && (
            <Marker longitude={driverCoords[0]} latitude={driverCoords[1]} anchor="center">
              <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: C.white, borderWidth: 3, borderColor: C.purple }} />
            </Marker>
          )}

          <Marker longitude={nextStopCoords[0]} latitude={nextStopCoords[1]} anchor="bottom">
            <Ionicons name="location" size={34} color={C.orange} />
          </Marker>
        </Map>

        {eta && currentRide.status === 'accepted' && (
          <View style={{ position: 'absolute', bottom: 16, right: 16, backgroundColor: C.white, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 4 }}>
            <Text style={{ fontFamily: F.bold, color: C.purple, fontSize: 15 }}>{formatDuration(eta.durationMin)}</Text>
            <Text style={{ fontFamily: F.regular, color: C.grayText, fontSize: 10 }}>arrivée</Text>
          </View>
        )}
      </View> */}

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <Image
            source={{ uri: IMG.driver }}
            style={{ width: 56, height: 56, borderRadius: 28, marginRight: 14 }}
          />
          <View style={{ flex: 1 }}>
            <Text
              style={{ fontFamily: F.bold, color: "#1A1040", fontSize: 17 }}
            >
              {driverName}
            </Text>
            <View style={{ flexDirection: "row", gap: 10, width: "90%" }}>
              <Text
                style={{ fontFamily: F.semi, color: C.purple, fontSize: 11 }}
              >
                ⭐ {rating}
              </Text>
              <Text
                style={{ fontFamily: F.semi, color: "#9490A0", fontSize: 10 }}
              >
                • {vehicleLabel}
              </Text>
            </View>
          </View>
          <Image
            source={IMG.car}
            style={{ width: 64, height: 40 }}
            resizeMode="contain"
          />
        </View>

        <View style={{ flexDirection: "row", gap: 10, marginBottom: 16 }}>
          <TouchableOpacity
            style={{
              flex: 1,
              height: 44,
              borderRadius: 10,
              backgroundColor: C.purple + "15",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
              gap: 8,
            }}
          >
            <Ionicons name="call" size={16} color={C.purple} />
            <Text style={{ fontFamily: F.bold, color: C.purple, fontSize: 13 }}>
              Appeler
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={{
              flex: 1,
              height: 44,
              borderRadius: 10,
              backgroundColor: C.white,
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
              gap: 8,
              borderWidth: 1,
              borderColor: C.lightGray,
            }}
          >
            <Ionicons name="chatbubble-ellipses" size={16} color={C.black} />
            <Text style={{ fontFamily: F.bold, color: C.black, fontSize: 13 }}>
              Message
            </Text>
          </TouchableOpacity>
        </View>

        {eta && currentRide.status === "accepted" && (
          <View
            style={{
              flexDirection: "row",
              borderTopWidth: 1,
              borderTopColor: C.lightGray,
              paddingTop: 16,
              marginBottom: 4,
            }}
          >
            <View
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: C.purple + "15",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name="time-outline" size={18} color={C.purple} />
              </View>
              <View>
                <Text
                  style={{
                    fontFamily: F.regular,
                    color: "#9490A0",
                    fontSize: 11,
                  }}
                >
                  Arrivée dans
                </Text>
                <Text
                  style={{ fontFamily: F.bold, color: "#1A1040", fontSize: 15 }}
                >
                  {formatDuration(eta.durationMin)}
                </Text>
              </View>
            </View>
            <View
              style={{
                width: 1,
                backgroundColor: C.lightGray,
                marginHorizontal: 12,
              }}
            />
            <View
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: C.purple + "15",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name="location-outline" size={18} color={C.purple} />
              </View>
              <View>
                <Text
                  style={{
                    fontFamily: F.regular,
                    color: "#9490A0",
                    fontSize: 11,
                  }}
                >
                  Distance
                </Text>
                <Text
                  style={{ fontFamily: F.bold, color: "#1A1040", fontSize: 15 }}
                >
                  {formatDistance(eta.distanceKm)}
                </Text>
              </View>
            </View>
          </View>
        )}

        {currentRide.status === "ongoing" && (
          <View style={{ alignItems: "center", paddingVertical: 8 }}>
            <Text style={{ fontFamily: F.bold, color: C.orange, fontSize: 14 }}>
              Destination : {ride.destination.address}
            </Text>
          </View>
        )}

        {statusInfo && (
          <View
            style={{
              marginBottom: 20,
              marginTop: 16,
              paddingHorizontal: 10,
              paddingVertical: 12,
              borderRadius: 14,
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: C.purple + "15",

              borderColor: C.lightGray,
            }}
          >
            <View
              style={{
                width: 25,
                height: 25,
                borderRadius: 25,
                borderWidth: 2,
                borderColor: C.purple,
                alignItems: "center",
                justifyContent: "center",
                marginRight: 10,
              }}
            >
              <Ionicons name="information" size={20} color={C.purple} />
            </View>
            <Text
              style={{
                flex: 1,
                fontFamily: F.regular,
                fontSize: 11,
                lineHeight: 22,
                color: C.slateText,
              }}
            >
              Le chauffeur est en route. Vous serez notifié lorsqu'il arriveraà
              votre point de prise en charge.
            </Text>
          </View>
          // <View style={{ flexDirection: 'row', gap: 10, backgroundColor: C.purple + '0D', borderRadius: 12, padding: 14 }}>
          //   <Ionicons name="information-circle" size={20} color={C.purple} />
          //   <Text style={{ flex: 1, fontFamily: F.regular, color: C.purple, fontSize: 12, lineHeight: 18 }}>{statusInfo}</Text>
          // </View>
        )}
      </ScrollView>

      <BottomTab active="rides" onNavigate={onNavigate} />
    </View>
  );
}
