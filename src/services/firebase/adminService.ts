import {
  collection, query, where, getDocs, doc, getDoc, updateDoc, Timestamp,
} from 'firebase/firestore';
import { db } from '@/services/firebase/config';
import { Driver, ApprovalStatus } from '@/types';

export interface PendingDriver extends Driver {
  userName: string;
  userPhone: string;
  userEmail: string;
}

export async function getPendingDrivers(): Promise<PendingDriver[]> {
  const q = query(collection(db, 'drivers'), where('approvalStatus', '==', 'pending'));
  const snap = await getDocs(q);

  const drivers = snap.docs
    .map((d) => ({ id: d.id, ...d.data() } as Driver))
    .filter((d) => d.onboardingComplete);

  const userSnaps = await Promise.all(
    drivers.map((d) => getDoc(doc(db, 'users', d.userId))),
  );

  return drivers.reduce<PendingDriver[]>((acc, driver, i) => {
    const userSnap = userSnaps[i];
    if (userSnap.exists()) {
      const u = userSnap.data();
      acc.push({ ...driver, userName: u.name, userPhone: u.phone, userEmail: u.email });
    }
    return acc;
  }, []);
}

export async function updateDriverApproval(uid: string, status: ApprovalStatus): Promise<void> {
  await updateDoc(doc(db, 'drivers', uid), { approvalStatus: status });
}

export async function getStats(): Promise<{
  clients: number;
  drivers: number;
  pendingDrivers: number;
  ridesToday: number;
  earningsToday: number;
}> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [clientsSnap, driversSnap, pendingSnap] = await Promise.all([
    getDocs(query(collection(db, 'users'), where('role', '==', 'client'))),
    getDocs(query(collection(db, 'users'), where('role', '==', 'driver'))),
    getDocs(query(collection(db, 'drivers'), where('approvalStatus', '==', 'pending'))),
  ]);

  // Compound query (status + createdAt) requires a Firestore composite index.
  // Isolated so a missing index doesn't zero-out the user/driver counts.
  let ridesToday = 0;
  let earningsToday = 0;
  try {
    const ridesSnap = await getDocs(query(
      collection(db, 'rides'),
      where('status', '==', 'completed'),
      where('createdAt', '>=', Timestamp.fromDate(today)),
    ));
    ridesToday = ridesSnap.size;
    earningsToday = ridesSnap.docs.reduce((sum, d) => sum + (d.data().price ?? 0), 0);
  } catch (e) {
    console.warn('[adminService] rides query failed (index may be missing):', e);
  }

  return {
    clients: clientsSnap.size,
    drivers: driversSnap.size,
    pendingDrivers: pendingSnap.size,
    ridesToday,
    earningsToday,
  };
}
