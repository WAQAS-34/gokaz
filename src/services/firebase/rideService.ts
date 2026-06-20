import {
  collection, doc, addDoc, getDoc, updateDoc, onSnapshot,
  query, where, getDocs, serverTimestamp, runTransaction, Timestamp,
} from 'firebase/firestore';
import type { Unsubscribe } from 'firebase/firestore';
import { db } from '@/services/firebase/config';
import { Ride, RideWithProximity, RideStatus, VehicleType, Driver } from '@/types';
import { haversineDistance } from '@/utils/pricing';
import { DRIVER_PERIMETER_KM } from '@/constants/business';

export async function createRide(data: Omit<Ride, 'id' | 'createdAt'>): Promise<string> {
  const ref = await addDoc(collection(db, 'rides'), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getRide(rideId: string): Promise<Ride | null> {
  const snap = await getDoc(doc(db, 'rides', rideId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Ride;
}

export function listenToRide(rideId: string, callback: (ride: Ride) => void): Unsubscribe {
  return onSnapshot(doc(db, 'rides', rideId), (snap) => {
    if (snap.exists()) callback({ id: snap.id, ...snap.data() } as Ride);
  });
}

export function listenToDriver(driverId: string, callback: (driver: Driver) => void): Unsubscribe {
  return onSnapshot(doc(db, 'drivers', driverId), (snap) => {
    if (snap.exists()) callback({ id: snap.id, ...snap.data() } as Driver);
  });
}

export async function getPendingRidesForDriver(
  vehicleType: VehicleType,
  driverLocation: { lat: number; lng: number },
): Promise<RideWithProximity[]> {
  const q = query(
    collection(db, 'rides'),
    where('status', '==', 'searching'),
    where('vehicleType', '==', vehicleType),
  );
  const snap = await getDocs(q);
  const rides: Ride[] = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Ride));
  return rides
    .filter((r) => {
      const dist = haversineDistance(driverLocation.lat, driverLocation.lng, r.pickup.lat, r.pickup.lng);
      return dist <= DRIVER_PERIMETER_KM;
    })
    .map((r) => {
      const distKm = haversineDistance(driverLocation.lat, driverLocation.lng, r.pickup.lat, r.pickup.lng);
      return {
        ...r,
        distanceToPickupMeters: Math.round(distKm * 1000),
        etaToPickupMinutes: Math.max(1, Math.round(distKm / 30 * 60)),
      };
    });
}

export async function acceptRide(rideId: string, driverId: string): Promise<boolean> {
  try {
    await runTransaction(db, async (tx) => {
      const rideRef = doc(db, 'rides', rideId);
      const rideSnap = await tx.get(rideRef);
      if (!rideSnap.exists() || rideSnap.data()?.status !== 'searching') {
        throw new Error('already_taken');
      }
      tx.update(rideRef, { status: 'accepted', driverId });
    });
    return true;
  } catch {
    return false;
  }
}

export async function updateRideStatus(rideId: string, status: RideStatus): Promise<void> {
  await updateDoc(doc(db, 'rides', rideId), { status });
}

export async function getDriverCompletedRidesToday(driverId: string): Promise<Ride[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const q = query(
    collection(db, 'rides'),
    where('driverId', '==', driverId),
    where('status', '==', 'completed'),
    where('createdAt', '>=', Timestamp.fromDate(today)),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Ride));
}

export async function submitRating(rideId: string, rating: number, comment: string): Promise<void> {
  const rideRef = doc(db, 'rides', rideId);
  const rideSnap = await getDoc(rideRef);
  if (!rideSnap.exists()) return;

  const driverId = rideSnap.data()?.driverId;
  if (!driverId) return;

  await runTransaction(db, async (tx) => {
    const driverRef = doc(db, 'drivers', driverId);
    const driverSnap = await tx.get(driverRef);
    if (!driverSnap.exists()) return;

    const count = driverSnap.data().ratingCount ?? 0;
    const currentAvg = driverSnap.data().rating ?? 0;
    const newAvg = Math.round(((currentAvg * count + rating) / (count + 1)) * 10) / 10;

    tx.update(rideRef, { clientRating: rating, clientComment: comment });
    tx.update(driverRef, { ratingCount: count + 1, rating: newAvg });
  });
}
