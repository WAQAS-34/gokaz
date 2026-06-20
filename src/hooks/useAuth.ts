import { useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { getCurrentUserProfile, getDriverProfile, onAuthChanged } from '@/services/firebase/authService';

export function useAuth() {
  const { setUser, setDriver, setLoading, logout } = useAppStore();

  useEffect(() => {
    setLoading(true);
    const unsub = onAuthChanged(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const profile = await getCurrentUserProfile(firebaseUser.uid);
          if (profile?.role === 'driver') {
            const driverProfile = await getDriverProfile(firebaseUser.uid);
            setDriver(driverProfile);
          }
          setUser(profile);
        } catch {
          logout();
        }
      } else {
        logout();
        setLoading(false);
      }
    });
    return unsub;
  }, []);
}
