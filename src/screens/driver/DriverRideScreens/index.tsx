import React, { useEffect } from 'react';
import { Alert } from 'react-native';
import { User } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import { acceptRide, updateRideStatus } from '@/services/firebase/rideService';
import { RideListStep } from './steps/RideListStep';
import { AcceptRideStep } from './steps/AcceptRideStep';
import { DriveToPickupStep } from './steps/DriveToPickupStep';
import { RideInProgressStep } from './steps/RideInProgressStep';
import { RideCompletedStep } from './steps/RideCompletedStep';
import { RideWithProximity } from '@/types';

interface Props {
  onNavigate: (screen: string) => void;
  user: User | null;
}

const RIDE_STEPS = ['newride', 'topickup', 'inprogress', 'done'] as const;

export function DriverRideScreen({ onNavigate, user }: Props) {
  const driverStep = useAppStore((s) => s.driverStep);
  const selectedRide = useAppStore((s) => s.driverActiveRide);
  const activeRideId = useAppStore((s) => s.driverActiveRideId);
  const setDriverStep = useAppStore((s) => s.setDriverStep);
  const setDriverActiveRide = useAppStore((s) => s.setDriverActiveRide);
  const setDriverActiveRideId = useAppStore((s) => s.setDriverActiveRideId);

  // Guard: if in a ride step but the ride was lost from store, go home
  useEffect(() => {
    if ((RIDE_STEPS as readonly string[]).includes(driverStep) && !selectedRide) {
      onNavigate('driverHome');
    }
  }, []);

  function handleSelectRide(ride: RideWithProximity) {
    setDriverActiveRide(ride);
    setDriverStep('newride');
  }

  function goToDashboard() {
    setDriverActiveRide(null);
    setDriverActiveRideId(null);
    setDriverStep(null);
    onNavigate('driverHome');
  }

  async function handleAcceptRide() {
    if (!selectedRide || !user) return;
    const success = await acceptRide(selectedRide.id, user.id);
    if (!success) {
      Alert.alert('Course déjà prise', 'Cette course a été acceptée par un autre chauffeur.');
      goToDashboard();
      return;
    }
    setDriverActiveRideId(selectedRide.id);
    setDriverStep('topickup');
  }

  async function handleArrived() {
    if (activeRideId) await updateRideStatus(activeRideId, 'driver_arrived');
    setDriverStep('inprogress');
  }

  async function handleCompleteRide() {
    if (activeRideId) await updateRideStatus(activeRideId, 'completed');
    setDriverStep('done');
  }

  if (driverStep === 'newride' && selectedRide) {
    return (
      <AcceptRideStep
        ride={selectedRide}
        onAccept={handleAcceptRide}
        onDecline={goToDashboard}
        onNavigate={onNavigate}
      />
    );
  }

  if (driverStep === 'topickup' && selectedRide) {
    return <DriveToPickupStep ride={selectedRide} onArrived={handleArrived} onNavigate={onNavigate} />;
  }

  if (driverStep === 'inprogress' && selectedRide) {
    return <RideInProgressStep ride={selectedRide} onComplete={handleCompleteRide} onNavigate={onNavigate} />;
  }

  if (driverStep === 'done' && selectedRide) {
    return <RideCompletedStep ride={selectedRide} onBack={goToDashboard} />;
  }

  return <RideListStep onSelectRide={handleSelectRide} onNavigate={onNavigate} />;
}
