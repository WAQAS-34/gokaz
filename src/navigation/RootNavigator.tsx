import React from 'react';
import { useAppStore } from '@/store/useAppStore';
import { useAuth } from '@/hooks/useAuth';
import { LoadingScreen } from '@/screens/LoadingScreen';
import { LoginScreen } from '@/screens/auth/LoginScreen';
import { RegisterScreen } from '@/screens/auth/RegisterScreen';
import { ClientHomeScreen } from '@/screens/client/ClientHomeScreen';
import { RideScreen } from '@/screens/client/RideScreen';
import { ClientRatingScreen } from '@/screens/client/ClientRatingScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { DriverDashboardScreen } from '@/screens/driver/DriverDashboardScreen';
import { DriverRideScreen } from '@/screens/driver/DriverRideScreens';
import { DriverOnboardingScreen } from '@/screens/driver/DriverOnboardingScreen';
import { DriverPendingScreen } from '@/screens/driver/DriverPendingScreen';
import { AdminScreen } from '@/screens/admin/AdminScreen';

/**
 * Lightweight string-based router.
 * Replace with react-navigation stack when ready to adopt full navigation.
 */
export type Screen =
  | 'loading' | 'login' | 'register'
  | 'clientHome' | 'clientRide' | 'clientRating' | 'profile'
  | 'driverHome' | 'driverRide' | 'driverOnboarding' | 'driverPending'
  | 'driverDocs' | 'driverProfile'
  | 'admin';

export function RootNavigator() {
  const { user, driver, isLoading } = useAppStore();
  const [screen, setScreen] = React.useState<Screen>('loading');

  useAuth();

  React.useEffect(() => {
    if (isLoading) return;
    if (!user) { setScreen('login'); return; }
    if (user.role === 'admin') { setScreen('admin'); return; }
    if (user.role === 'driver') {
      if (!driver) { setScreen('driverOnboarding'); return; }
      if (driver.approvalStatus === 'approved') setScreen('driverHome');
      else if (!driver.onboardingComplete) setScreen('driverOnboarding');
      else setScreen('driverPending');
      return;
    }
    setScreen('clientHome');
  }, [isLoading, user, driver]);

  const navigate = (s: string) => setScreen(s as Screen);

  if (isLoading || screen === 'loading') return <LoadingScreen />;

  switch (screen) {
    case 'login':            return <LoginScreen onNavigate={navigate} />;
    case 'register':         return <RegisterScreen onNavigate={navigate} />;
    case 'clientHome':       return <ClientHomeScreen onNavigate={navigate} user={user} />;
    case 'clientRide':       return <RideScreen onNavigate={navigate} />;
    case 'clientRating':     return <ClientRatingScreen onNavigate={navigate} />;
    case 'profile':          return <ProfileScreen onNavigate={navigate} user={user} />;
    case 'driverHome':       return <DriverDashboardScreen onNavigate={navigate} user={user} />;
    case 'driverRide':       return <DriverRideScreen onNavigate={navigate} user={user} />;
    case 'driverProfile':    return <ProfileScreen onNavigate={navigate} user={user} />;
    case 'driverOnboarding': return <DriverOnboardingScreen onNavigate={navigate} />;
    case 'driverPending':    return <DriverPendingScreen onNavigate={navigate} />;
    case 'admin':            return <AdminScreen onNavigate={navigate} />;
    default:                 return <LoginScreen onNavigate={navigate} />;
  }
}
