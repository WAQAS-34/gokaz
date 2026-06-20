export type UserRole = 'client' | 'driver' | 'admin';
export type UserStatus = 'active' | 'suspended' | 'deleted';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'suspended';
export type RideStatus =
  | 'searching' | 'accepted' | 'driver_arrived'
  | 'ongoing' | 'completed' | 'cancelled';
export type PaymentMethod = 'card' | 'cash';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type VehicleType = 'standard' | 'comfort' | 'xl';

export interface User {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  phone: string;
  payment?: PaymentMethod;
  rating?: number;
  status: UserStatus;
  createdAt: Date;
}

export interface Vehicle {
  type: VehicleType;
  brand: string;
  model: string;
  year?: string;
  plate: string;
  color: string;
}

export interface DriverDocuments {
  identityCard?: string;
  drivingLicense?: string;
  registrationCard?: string;
  insurance?: string;
  vehiclePhoto?: string;
}

export interface Driver {
  id: string;
  userId: string;
  name?: string;
  isOnline: boolean;
  approvalStatus: ApprovalStatus;
  location: { lat: number; lng: number };
  vehicle: Vehicle;
  documents: DriverDocuments;
  onboardingComplete?: boolean;
  ratingCount?: number;
  rating?: number;
  createdAt: Date;
}

export interface Location {
  address: string;
  lat: number;
  lng: number;
}

export interface Ride {
  id: string;
  clientId: string;
  driverId?: string;
  status: RideStatus;
  pickup: Location;
  destination: Location;
  distanceKm: number;
  durationMin: number;
  vehicleType: VehicleType;
  price: number;
  paymentMethod?: PaymentMethod;
  paymentStatus: PaymentStatus;
  clientRating?: number;
  clientComment?: string;
  createdAt: Date;
}

export interface RideWithProximity extends Ride {
  distanceToPickupMeters: number;
  etaToPickupMinutes: number;
}

export interface Payment {
  id: string;
  rideId: string;
  clientId: string;
  driverId: string;
  amount: number;
  currency: 'eur';
  status: PaymentStatus;
  platformFee: number;
  driverAmount: number;
  createdAt: Date;
}
