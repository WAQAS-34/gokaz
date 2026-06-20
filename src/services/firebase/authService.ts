import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/services/firebase/config';
import { User, Driver, Vehicle } from '@/types';

export async function registerUser(params: {
  email: string;
  password: string;
  name: string;
  phone: string;
  role: 'client' | 'driver';
  payment?: 'card' | 'cash';
}): Promise<User> {
  const { email, password, name, phone, role, payment } = params;
  const cred = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  const uid = cred.user.uid;

  const userData = {
    role, name, email: email.trim().toLowerCase(), phone,
    payment: payment ?? 'cash',
    status: 'active' as const,
    createdAt: new Date(),
  };
  await setDoc(doc(db, 'users', uid), { id: uid, ...userData, createdAt: serverTimestamp() });

  if (role === 'driver') {
    await setDoc(doc(db, 'drivers', uid), {
      userId: uid, name, isOnline: false, approvalStatus: 'pending',
      location: { lat: 0, lng: 0 },
      vehicle: { type: 'standard', brand: '', model: '', plate: '', color: '' },
      documents: {},
      onboardingComplete: false,
      ratingCount: 0,
      createdAt: serverTimestamp(),
    });
  }
  return { id: uid, ...userData };
}

export async function loginUser(email: string, password: string): Promise<User> {
  const cred = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  const uid = cred.user.uid;
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) throw new Error('Utilisateur introuvable.');
  const data = snap.data();
  if (data.status === 'suspended') {
    await signOut(auth);
    throw new Error('Compte suspendu.');
  }
  return { id: uid, ...data } as User;
}

export async function getCurrentUserProfile(uid: string): Promise<User | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  return { id: uid, ...snap.data() } as User;
}

export async function getDriverProfile(uid: string): Promise<Driver | null> {
  const snap = await getDoc(doc(db, 'drivers', uid));
  if (!snap.exists()) return null;
  return { id: uid, ...snap.data() } as Driver;
}

export async function updateDriverVehicle(uid: string, vehicle: Vehicle): Promise<void> {
  await updateDoc(doc(db, 'drivers', uid), { vehicle, onboardingComplete: true });
}

export async function updateDriverOnlineStatus(uid: string, isOnline: boolean): Promise<void> {
  await updateDoc(doc(db, 'drivers', uid), { isOnline });
}

export async function updateDriverLocation(uid: string, location: { lat: number; lng: number }): Promise<void> {
  await updateDoc(doc(db, 'drivers', uid), { location });
}

export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

export function onAuthChanged(cb: (user: FirebaseUser | null) => void) {
  return onAuthStateChanged(auth, cb);
}
