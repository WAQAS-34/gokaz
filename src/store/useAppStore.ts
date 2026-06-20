import { create } from 'zustand';
import { User, Driver, Ride, RideWithProximity } from '@/types';

export type DriverStep = 'dashboard' | 'newride' | 'topickup' | 'inprogress' | 'done';

interface AppState {
  user: User | null;
  driver: Driver | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  currentRide: Ride | null;
  availableRides: RideWithProximity[];
  pendingSelectedRide: Ride | null;
  driverLocation: { lat: number; lng: number } | null;

  // Driver active ride session — persists across tab navigation
  driverStep: DriverStep;
  driverActiveRide: Ride | null;
  driverActiveRideId: string | null;

  setUser: (user: User | null) => void;
  setDriver: (driver: Driver | null) => void;
  setLoading: (loading: boolean) => void;
  setCurrentRide: (ride: Ride | null) => void;
  setAvailableRides: (rides: RideWithProximity[]) => void;
  setPendingSelectedRide: (ride: Ride | null) => void;
  setDriverLocation: (loc: { lat: number; lng: number } | null) => void;
  setDriverStep: (step: DriverStep | null) => void;
  setDriverActiveRide: (ride: Ride | null) => void;
  setDriverActiveRideId: (id: string | null) => void;
  logout: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  driver: null,
  isLoading: true,
  isAuthenticated: false,
  currentRide: null,
  availableRides: [],
  pendingSelectedRide: null,
  driverLocation: null,
  driverStep: 'dashboard',
  driverActiveRide: null,
  driverActiveRideId: null,

  setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false }),
  setDriver: (driver) => set({ driver }),
  setLoading: (isLoading) => set({ isLoading }),
  setCurrentRide: (currentRide) => set({ currentRide }),
  setAvailableRides: (availableRides) => set({ availableRides }),
  setPendingSelectedRide: (pendingSelectedRide) => set({ pendingSelectedRide }),
  setDriverLocation: (driverLocation) => set({ driverLocation }),
  setDriverStep: (driverStep) => set({ driverStep }),
  setDriverActiveRide: (driverActiveRide) => set({ driverActiveRide }),
  setDriverActiveRideId: (driverActiveRideId) => set({ driverActiveRideId }),
  logout: () => set({
    user: null, driver: null, isAuthenticated: false,
    currentRide: null, availableRides: [], pendingSelectedRide: null,
    driverLocation: null, driverStep: 'dashboard',
    driverActiveRide: null, driverActiveRideId: null,
  }),
}));
