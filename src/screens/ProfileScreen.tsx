import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BottomTab } from "@/components/shared/BottomTab";
import { logoutUser } from "@/services/firebase/authService";
import { useAppStore } from "@/store/useAppStore";
import { C, F } from "@/constants/theme";
import { User } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

interface Props {
  onNavigate: (screen: string) => void;
  user: User | null;
}

type IconName = React.ComponentProps<typeof Ionicons>["name"];

const BG = "#F5F2FF";

const CLIENT_ONLY_ITEMS: {
  icon: IconName;
  label: string;
  getValue: (u: User | null) => string;
}[] = [
  {
    icon: "card",
    label: "Mode de paiement",
    getValue: (u: User | null) =>
      u?.payment === "card" ? "Carte bancaire 🏦" : "Espèces",
  },
  { icon: "location", label: "Adresses enregistrées", getValue: () => "" },
];

const SHARED_ITEMS: {
  icon: IconName;
  label: string;
  getValue: (u: User | null) => string;
}[] = [
  { icon: "time", label: "Historique des courses", getValue: () => "" },
  { icon: "help-circle", label: "Aide et support", getValue: () => "" },
  {
    icon: "information-circle",
    label: "À propos de GOKAZ",
    getValue: () => "",
  },
];

export function ProfileScreen({ onNavigate, user }: Props) {
  const logout = useAppStore((s) => s.logout);
  const isDriver = user?.role === "driver";

  async function handleLogout() {
    await logoutUser();
    logout();
    onNavigate("login");
  }

  const items: {
    icon: IconName;
    label: string;
    getValue: (u: User | null) => string;
  }[] = [
    {
      icon: "call",
      label: "Téléphone",
      getValue: (u: User | null) => u?.phone || "-",
    },
    ...(isDriver ? [] : CLIENT_ONLY_ITEMS),
    ...SHARED_ITEMS,
  ];

  return (
    <View style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />

      <SafeAreaView edges={["top"]} style={s.headerWrap}>
        <View style={s.header}>
          <Text style={s.headerTitle}>Profil</Text>
          <TouchableOpacity style={s.settingsBtn}>
            <Ionicons name="settings-outline" size={20} color={C.purple} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: 32,
          marginTop: 16,
        }}
      >
        <LinearGradient
          colors={["#6C1DC7", "#1E0B50"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={s.profileCard}
        >
          <View style={s.avatar}>
            <Text style={{ fontFamily: F.bold, color: C.white, fontSize: 32 }}>
              {user?.name?.[0]?.toUpperCase() || "?"}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.semi, color: C.white, fontSize: 20 }}>
              {user?.name || "Utilisateur"}
            </Text>
            <Text
              style={{ fontFamily: F.regular, color: C.white, fontSize: 13 }}
            >
              {user?.email || ""}
            </Text>
          </View>
        </LinearGradient>
        {/* Menu items */}
        {items.map((item) => (
          <TouchableOpacity key={item.label} style={s.menuCard}>
            <View style={s.iconCircle}>
              <Ionicons name={item.icon} size={18} color={C.white} />
            </View>
            {/* <Text style={{ fontSize: 20, marginRight: 14 }}>{item.icon}</Text> */}
            <Text
              style={{
                fontFamily: F.semi,
                color: C.navy,
                flex: 1,
                fontSize: 13,
              }}
            >
              {item.label}
            </Text>
            <Text
              style={{ fontFamily: F.regular, color: C.purple, fontSize: 11 }}
            >
              {item.getValue(user)}
            </Text>
            <Ionicons name="chevron-forward" size={17} color={C.gray} />
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          onPress={handleLogout}
          style={{
            height: 52,
            borderRadius: 12,
            backgroundColor: C.orange,
            alignItems: "center",
            justifyContent: "center",
            marginTop: 24,
          }}
        >
          <Text style={{ fontFamily: F.bold, color: C.white, fontSize: 15 }}>
            Se déconnecter
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <BottomTab active="profile" onNavigate={onNavigate} isDriver={isDriver} />
    </View>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.white },

  headerWrap: { backgroundColor: C.white, paddingTop: 10 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    // paddingBottom:16
    // paddingVertical: 14,
  },
  headerTitle: { fontFamily: F.semi, color: C.navy, fontSize: 20 },
  settingsBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: C.purple + "15",
    alignItems: "center",
    justifyContent: "center",
  },

  profileCard: {
    marginBottom: 16,
    borderRadius: 18,
    paddingVertical: 22,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    backgroundColor: "#6C1DC7",
  },
  avatar: {
    width: 85,
    height: 85,
    borderRadius: 85,
    backgroundColor: C.purple,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontFamily: F.black, color: C.white, fontSize: 30 },

  menuCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.white,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 10,
    shadowColor: C.darkGray,
    shadowOpacity: 0.08,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
    borderWidth: 1,
    borderColor: C.lightGray,
    marginTop: 10,
  },

  iconCircle: {
    width: 35,
    height: 35,
    borderRadius: 35,
    backgroundColor: C.purple,
    alignItems: "center",
    justifyContent: "center",
  },
});
