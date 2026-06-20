import React, { useState } from 'react';
import { BookingStep, TripResult } from './steps/BookingStep';
import { DriverSearchStep } from './steps/DriverSearchStep';
import { DriverFoundStep } from './steps/DriverFoundStep';
import { useAppStore } from '@/store/useAppStore';
import { calculatePrice } from '@/utils/pricing';
import { Ride, VehicleType, PaymentMethod } from '@/types';

interface Props {
  onNavigate: (screen: string) => void;
}

type Step = 'booking' | 'searching' | 'driverFound';

const ACTIVE_RIDE_STATUSES: Ride['status'][] = ['accepted', 'driver_arrived', 'ongoing'];
const VEHICLE_TYPES: VehicleType[] = ['standard', 'comfort', 'xl'];

function resolveInitialStep(currentRide: Ride | null): Step {
  if (!currentRide) return 'booking';
  if (currentRide.status === 'searching') return 'searching';
  if (ACTIVE_RIDE_STATUSES.includes(currentRide.status)) return 'driverFound';
  return 'booking';
}

export function RideScreen({ onNavigate }: Props) {
  const user = useAppStore((s) => s.user);
  const currentRide = useAppStore((s) => s.currentRide);
  const setCurrentRide = useAppStore((s) => s.setCurrentRide);

  const [step, setStep] = useState<Step>(() => resolveInitialStep(currentRide));
  const [result, setResult] = useState<TripResult | null>(null);
  const [selectedOption, setSelectedOption] = useState(0);
  const [payment, setPayment] = useState<PaymentMethod>('card');
  const [activeRide, setActiveRide] = useState<Ride | null>(() =>
    currentRide && ACTIVE_RIDE_STATUSES.includes(currentRide.status) ? currentRide : null
  );

  function handleDriverFound(ride: Ride) {
    setActiveRide(ride);
    setCurrentRide(ride);
    setStep('driverFound');
  }

  function handleCancel() {
    setActiveRide(null);
    setCurrentRide(null);
    setStep('booking');
  }

  if (step === 'searching') {
    // Restore from store when navigating back to an in-progress search
    if (!result && currentRide?.status === 'searching') {
      return (
        <DriverSearchStep
          existingRideId={currentRide.id}
          onCancel={handleCancel}
          onDriverFound={handleDriverFound}
          onNavigate={onNavigate}
        />
      );
    }
    if (result && user) {
      const vehicleType = VEHICLE_TYPES[selectedOption];
      const finalPrice = calculatePrice(result.distanceKm, vehicleType);
      return (
        <DriverSearchStep
          rideData={{
            clientId: user.id,
            pickup: { address: result.pickupAddress, lat: result.pickupCoords[1], lng: result.pickupCoords[0] },
            destination: { address: result.destinationAddress, lat: result.destinationCoords[1], lng: result.destinationCoords[0] },
            distanceKm: result.distanceKm,
            durationMin: result.durationMin,
            vehicleType,
            price: finalPrice,
            paymentMethod: payment,
            paymentStatus: 'pending',
            status: 'searching',
          }}
          onCancel={handleCancel}
          onDriverFound={handleDriverFound}
          onNavigate={onNavigate}
        />
      );
    }
  }

  if (step === 'driverFound' && activeRide) {
    return (
      <DriverFoundStep
        ride={activeRide}
        onRideCompleted={() => {
          setActiveRide(null);
          onNavigate('clientRating');
        }}
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <BookingStep
      result={result}
      selectedOption={selectedOption}
      payment={payment}
      onResult={setResult}
      onSelectOption={setSelectedOption}
      onSelectPayment={setPayment}
      onSearchDrivers={() => setStep('searching')}
      onNavigate={onNavigate}
    />
  );
}
