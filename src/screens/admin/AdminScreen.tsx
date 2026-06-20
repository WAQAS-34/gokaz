import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { GokazLogo } from '@/components/ui';
import { logoutUser } from '@/services/firebase/authService';
import { getPendingDrivers, updateDriverApproval, getStats, PendingDriver } from '@/services/firebase/adminService';
import { useAppStore } from '@/store/useAppStore';
import { C, F } from '@/constants/theme';
import { formatPrice } from '@/utils/pricing';

interface Props {
  onNavigate: (screen: string) => void;
}

type Tab = 'stats' | 'drivers' | 'rides';

const TABS: { k: Tab; l: string }[] = [
  { k: 'stats', l: 'Stats' },
  { k: 'drivers', l: 'Chauffeurs' },
  { k: 'rides', l: 'Courses' },
];

const BG = '#F5F2FF';
const CARD = '#FFFFFF';
const TEXT_DARK = '#1A1040';
const TEXT_MUTED = '#9490A0';

export function AdminScreen({ onNavigate }: Props) {
  const [tab, setTab] = useState<Tab>('stats');
  const logout = useAppStore((s) => s.logout);

  const [pendingDrivers, setPendingDrivers] = useState<PendingDriver[]>([]);
  const [stats, setStats] = useState({ clients: 0, drivers: 0, pendingDrivers: 0, ridesToday: 0, earningsToday: 0 });
  const [loadingDrivers, setLoadingDrivers] = useState(false);
  const [loadingStats, setLoadingStats] = useState(false);

  const fetchDrivers = useCallback(async () => {
    setLoadingDrivers(true);
    try {
      const drivers = await getPendingDrivers();
      setPendingDrivers(drivers);
    } catch {
      Alert.alert('Erreur', 'Impossible de charger les chauffeurs.');
    } finally {
      setLoadingDrivers(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const s = await getStats();
      setStats(s);
    } catch (e) {
      console.error('[AdminScreen] fetchStats error:', e);
      Alert.alert('Erreur', 'Impossible de charger les statistiques.');
    } finally {
      setLoadingStats(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    fetchDrivers();
  }, []);

  async function handleApprove(uid: string) {
    await updateDriverApproval(uid, 'approved');
    fetchDrivers();
    fetchStats();
  }

  async function handleReject(uid: string) {
    await updateDriverApproval(uid, 'rejected');
    fetchDrivers();
    fetchStats();
  }

  async function handleLogout() {
    await logoutUser();
    logout();
    onNavigate('login');
  }

  const STATS_CONFIG = [
    { icon: 'people' as const, label: 'Clients', value: String(stats.clients), iconBg: '#EDE8FF', iconColor: C.purple },
    { icon: 'directions-car' as const, label: 'Chauffeurs', value: String(stats.drivers), iconBg: '#FFF3EC', iconColor: C.orange },
    { icon: 'hourglass-empty' as const, label: 'En attente', value: String(stats.pendingDrivers), iconBg: '#FFF4E5', iconColor: C.warning },
    { icon: 'local-taxi' as const, label: 'Courses du jour', value: String(stats.ridesToday), iconBg: '#E8F9EE', iconColor: C.success },
    { icon: 'account-balance-wallet' as const, label: 'Revenus du jour', value: formatPrice(stats.earningsToday), iconBg: '#E8F9EE', iconColor: C.success },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: BG }}>
      <SafeAreaView style={{ backgroundColor: C.purpleDark }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 }}>
          <GokazLogo size={20} />
          <TouchableOpacity onPress={handleLogout} style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: C.purpleMid, alignItems: 'center', justifyContent: 'center' }}>
            <MaterialIcons name="logout" size={20} color={C.white} />
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: 'row', marginHorizontal: 16, backgroundColor: C.purpleMid, borderRadius: 12, padding: 4, marginBottom: 12 }}>
          {TABS.map((t) => (
            <TouchableOpacity
              key={t.k}
              onPress={() => setTab(t.k)}
              style={{ flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: tab === t.k ? C.purple : 'transparent', alignItems: 'center' }}
            >
              <Text style={{ fontFamily: F.bold, color: tab === t.k ? C.white : C.muted, fontSize: 13 }}>{t.l}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        {tab === 'stats' && (
          loadingStats ? (
            <ActivityIndicator color={C.purple} style={{ marginTop: 40 }} />
          ) : (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {STATS_CONFIG.map((s) => (
                <View
                  key={s.label}
                  style={{ width: '47%', backgroundColor: CARD, borderRadius: 16, padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 }}
                >
                  <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: s.iconBg, alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                    <MaterialIcons name={s.icon} size={22} color={s.iconColor} />
                  </View>
                  <Text style={{ fontFamily: F.black, color: TEXT_DARK, fontSize: 22 }} numberOfLines={1}>{s.value}</Text>
                  <Text style={{ fontFamily: F.regular, color: TEXT_MUTED, fontSize: 12, marginTop: 4 }}>{s.label}</Text>
                </View>
              ))}
            </View>
          )
        )}

        {tab === 'drivers' && (
          <View>
            <Text style={{ fontFamily: F.bold, color: TEXT_DARK, fontSize: 16, marginBottom: 16 }}>Chauffeurs en attente</Text>
            {loadingDrivers ? (
              <ActivityIndicator color={C.purple} />
            ) : pendingDrivers.length === 0 ? (
              <View style={{ backgroundColor: CARD, borderRadius: 16, padding: 20, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 1 }}>
                <Text style={{ fontFamily: F.regular, color: TEXT_MUTED, textAlign: 'center' }}>Aucun chauffeur en attente</Text>
              </View>
            ) : (
              pendingDrivers.map((d) => (
                <View key={d.id} style={{ backgroundColor: CARD, borderRadius: 16, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                    <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: '#EDE8FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                      <Text style={{ fontFamily: F.black, color: C.purple, fontSize: 18 }}>{d.userName?.[0]?.toUpperCase() || '?'}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: F.bold, color: TEXT_DARK }}>{d.userName}</Text>
                      <Text style={{ fontFamily: F.regular, color: TEXT_MUTED, fontSize: 12 }}>
                        {d.vehicle.brand} {d.vehicle.model} • {d.vehicle.plate}
                      </Text>
                      <Text style={{ fontFamily: F.regular, color: TEXT_MUTED, fontSize: 11 }}>{d.userPhone}</Text>
                    </View>
                    <View style={{ backgroundColor: C.warning + '22', borderRadius: 99, paddingHorizontal: 8, paddingVertical: 4 }}>
                      <Text style={{ fontFamily: F.bold, color: C.warning, fontSize: 11 }}>En attente</Text>
                    </View>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <TouchableOpacity onPress={() => handleApprove(d.id)} style={{ flex: 1, height: 40, borderRadius: 10, backgroundColor: C.success + '22', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.success }}>
                      <Text style={{ fontFamily: F.bold, color: C.success, fontSize: 13 }}>Approuver</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleReject(d.id)} style={{ flex: 1, height: 40, borderRadius: 10, backgroundColor: C.error + '22', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.error }}>
                      <Text style={{ fontFamily: F.bold, color: C.error, fontSize: 13 }}>Refuser</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {tab === 'rides' && (
          <View>
            <Text style={{ fontFamily: F.bold, color: TEXT_DARK, fontSize: 16, marginBottom: 16 }}>Courses récentes</Text>
            <View style={{ backgroundColor: CARD, borderRadius: 16, padding: 20, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 1 }}>
              <Text style={{ fontFamily: F.regular, color: TEXT_MUTED, textAlign: 'center' }}>Historique disponible prochainement</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
