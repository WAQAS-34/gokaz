import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ImageBackground,
  Image,
  StatusBar,
  ImageSourcePropType,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { GokazLogo, Btn, Input, Card } from "@/components/ui";
import { loginUser } from "@/services/firebase/authService";
import { useAppStore } from "@/store/useAppStore";
import { C, F } from "@/constants/theme";

interface Props {
  onNavigate: (screen: string) => void;
}

export function LoginScreen({ onNavigate }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const setUser = useAppStore((s) => s.setUser);

  async function handleLogin() {
    if (!email || !password) {
      Alert.alert("Erreur", "Remplissez tous les champs");
      return;
    }
    setLoading(true);
    try {
      const user = await loginUser(email, password);
      setUser(user);
      if (user.role === "driver") onNavigate("driverHome");
      else if (user.role === "admin") onNavigate("admin");
      else onNavigate("clientHome");
    } catch {
      Alert.alert("Erreur", "Email ou mot de passe incorrect");
    } finally {
      setLoading(false);
    }
  }

  const AuthButton = ({
    title,
    icon,
  }: {
    title: string;
    icon: ImageSourcePropType;
  }) => {
    return (
      <TouchableOpacity
        style={{
          height: 50,
          borderRadius: 10,
          borderWidth: 1,
          borderColor: C.lightGray,
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          flexDirection: "row",
          paddingHorizontal: 14,
        }}
      >
        <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
          <View
            style={{
              padding: 7,
              borderWidth: 1,
              borderColor: C.lightGray,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 8,
            }}
          >
            <Image style={{ width: 20, height: 20 }} source={icon} />
          </View>

          <Text style={{ fontFamily: F.semi, color: C.darkGray, fontSize: 12 }}>
            {title}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={C.darkGray} />
      </TouchableOpacity>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent
      />
      <ImageBackground
        source={require("@/assets/images/login_background.jpeg")}
        style={{ flex: 1, backgroundColor: C.purpleDark, paddingTop: 40 }}
      >
        <ScrollView contentContainerStyle={{ padding: 20 }}>
          <View style={{ marginBottom: 40 }}>
            <GokazLogo size={35} />
            <View style={{ marginTop: 50 }}>
              <Text
                style={{ fontFamily: F.bold, color: C.black, fontSize: 22 }}
              >
                {"Déplacez-vous\nen toute"}
              </Text>

              <Text
                style={{
                  fontFamily: F.bold,
                  color: C.orange,
                  fontSize: 22,
                  marginBottom: 20,
                }}
              >
                {"simplicité."}
              </Text>
              <Text
                style={{
                  fontFamily: F.regular,
                  color: C.black,
                  fontSize: 13,
                }}
              >
                {"Trajets rapides et sécuriséss\npartout en Guadeloupe."}
              </Text>
            </View>
          </View>

          <Card
            style={{
              marginBottom: 20,
              marginTop: 20,
              borderRadius: 27,
              backgroundColor: C.white,
              shadowRadius: 0.5,
              borderWidth: 1,
              borderColor: C.lightGray,
            }}
          >
            <Input
              style={{ backgroundColor: C.white, borderColor: C.lightGray }}
              value={email}
              onChange={setEmail}
              iconColor={C.purple}
              placeholder="Adresse email"
              keyboard="email-address"
              icon="mail-outline"
            />
            <Input
              value={password}
              iconColor={C.purple}
              onChange={setPassword}
              placeholder="Votre mot de passe"
              secure={!showPassword}
              icon="lock-closed-outline"
              onRightPress={() => setShowPassword(!showPassword)}
              style={{ backgroundColor: C.white, borderColor: C.lightGray }}
              rightIcon={showPassword ? "eye-outline" : "eye-off-outline"}
            />
            <TouchableOpacity
              style={{ alignSelf: "flex-end", marginBottom: 16 }}
            >
              <Text
                style={{ fontFamily: F.semi, color: C.purple, fontSize: 13 }}
              >
                Mot de passe oublié ?
              </Text>
            </TouchableOpacity>
            <Btn onPress={handleLogin} variant="orange" loading={loading}>
              <View
                style={{
                  flexDirection: "row",
                  height: "100%",
                  width: "100%",
                  flex: 1,
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingHorizontal: 15,
                }}
              >
                <View style={{ width: 20 }} />
                <Text
                  style={{ fontFamily: F.bold, fontSize: 15, color: C.white }}
                >
                  {"Se connecter"}
                </Text>
                <Ionicons name="arrow-forward" size={24} color={C.white} />
              </View>
            </Btn>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginVertical: 16,
              }}
            >
              <View
                style={{ flex: 1, height: 1.5, backgroundColor: C.lightGray }}
              />
              <Text
                style={{
                  fontFamily: F.regular,
                  color: C.darkGray,
                  paddingHorizontal: 10,
                  fontSize: 12,
                }}
              >
                ou
              </Text>
              <View
                style={{ flex: 1, height: 1.5, backgroundColor: C.lightGray }}
              />
            </View>
            <View style={{ gap: 10 }}>
              <AuthButton
                title={"Continuer avec téléphone"}
                icon={require("@/assets/images/iphone.png")}
              />
              <AuthButton
                title={"Continuer avec Google"}
                icon={require("@/assets/images/google.png")}
              />
              <AuthButton
                title={"Continuer avec Apple"}
                icon={require("@/assets/images/apple.png")}
              />
            </View>
            <View style={{ alignSelf: "center", marginTop: 20 }}>
              <Text
                style={{
                  fontFamily: F.regular,
                  color: C.darkGray,
                  fontSize: 13,
                }}
              >
                Pas encore de compte ?{" "}
              </Text>

              <TouchableOpacity
                onPress={() => onNavigate("register")}
                style={{
                  alignItems: "center",

                  marginBottom: 20,
                  flexDirection: "row",
                  gap: 8,
                }}
              >
                <Text style={{ fontFamily: F.semi, color: C.purple }}>
                  Créer un compte
                </Text>
                <Ionicons name="arrow-forward" size={22} color={C.purple} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={{ alignItems: "center" }}>
              <Text
                style={{
                  fontFamily: F.regular,
                  color: C.darkGray,
                  fontSize: 10.5,
                }}
              >
                En continuant, vous acceptez nos{" "}
                <Text style={{ fontFamily: F.semi, color: C.purple }}>
                  Conditions d'utilisation
                </Text>
              </Text>
            </TouchableOpacity>
          </Card>

          {/* <View style={{ gap: 10 }}>
            <TouchableOpacity
              onPress={() => onNavigate("driver")}
              style={{
                height: 44,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: C.purpleLight,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{ fontFamily: F.semi, color: C.muted, fontSize: 13 }}
              >
                🚗 Accès chauffeur (démo)
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onNavigate("admin")}
              style={{
                height: 44,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: C.purpleLight,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{ fontFamily: F.semi, color: C.muted, fontSize: 13 }}
              >
                ⚙️ Accès admin (démo)
              </Text>
            </TouchableOpacity>
          </View> */}
        </ScrollView>
      </ImageBackground>
    </View>
  );
}
