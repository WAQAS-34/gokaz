import React from 'react';
import { View, Text, TouchableOpacity, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { C, F } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type TabId = 'home' | 'rides' | 'docs' | 'profile';

type MaterialIconName = React.ComponentProps<typeof MaterialIcons>['name'];

interface Tab {
  id: TabId;
  label: string;
  icon: MaterialIconName;
  enabled: boolean;
}

const DRIVER_TABS: Tab[] = [
  { id: 'home',    label: 'Accueil',  icon: 'home',                   enabled: true },
  { id: 'rides',   label: 'Courses',  icon: 'directions-car',         enabled: true },
  { id: 'docs',    label: 'Revenus',  icon: 'account-balance-wallet', enabled: false },
  { id: 'profile', label: 'Profil',   icon: 'person',                 enabled: true },
];

const CLIENT_TABS: Tab[] = [
  { id: 'home',    label: 'Accueil',     icon: 'home',       enabled: true },
  { id: 'rides',   label: 'Réservation', icon: 'local-taxi', enabled: true },
  { id: 'profile', label: 'Profil',      icon: 'person',     enabled: true },
];

interface Props {
  active: TabId;
  onNavigate: (screen: string) => void;
  isDriver?: boolean;
}

export function BottomTab({ active, onNavigate, isDriver = false }: Props) {
  const tabs = isDriver ? DRIVER_TABS : CLIENT_TABS;
  const insets = useSafeAreaInsets();

  function handlePress(tab: Tab) {
    if (!tab.enabled || active === tab.id) return;

    if (isDriver) {
      if (tab.id === 'home')    { onNavigate('driverHome'); return; }
      if (tab.id === 'rides')   { onNavigate('driverRide'); return; }
      if (tab.id === 'profile') { onNavigate('driverProfile'); return; }
      return;
    }

    const clientScreens: Record<TabId, string> = {
      home: 'clientHome', rides: 'clientRide', profile: 'profile', docs: '',
    };
    onNavigate(clientScreens[tab.id]);
  }

  return (
    <View style={{ flexDirection: 'row', backgroundColor: C.white, borderTopWidth: 1, borderTopColor: '#E5E0F5', paddingBottom: 20, paddingTop: 10, }}>
      {tabs.map((t) => {
        const isActive = active === t.id;
        return (
          <TouchableOpacity
            key={t.id}
            onPress={() => handlePress(t)}
            style={{ flex: 1, alignItems: 'center' }}
          >
            <View style={isActive
              ? { backgroundColor: '#EDE8FF', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 6, alignItems: 'center', gap: 2 }
              : { paddingHorizontal: 14, paddingVertical: 6, alignItems: 'center', gap: 2 }
            }>
              <MaterialIcons name={t.icon} size={22} color={isActive ? C.purple : C.gray} />
              <Text style={{ fontFamily: isActive ? F.bold : F.regular, fontSize: 10, color: isActive ? C.purple : C.gray }}>
                {t.label}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
