import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Btn, Dropdown, Input } from "@/components/ui";
import { registerUser } from "@/services/firebase/authService";
import { useAppStore } from "@/store/useAppStore";
import { C, F } from "@/constants/theme";

interface Props {
  onNavigate: (screen: string) => void;
}

const ROLES = [
  {
    k: "client",
    icon: "person",
    title: "Client",
    sub: "Réservez un trajet",
  },
  {
    k: "driver",
    icon: "car-sport",
    title: "Chauffeur",
    sub: "Devenez chauffeur partenaire",
  },
] as const;

const CAR_BRANDS = [
  { label: "Toyota", value: "toyota" },
  { label: "Renault", value: "renault" },
  { label: "Peugeot", value: "peugeot" },
  { label: "Hyundai", value: "hyundai" },
  { label: "Mercedes-Benz", value: "mercedes" },
];

const CAR_MODELS = [
  { label: "Corolla", value: "corolla" },
  { label: "Clio", value: "clio" },
  { label: "208", value: "208" },
  { label: "i20", value: "i20" },
  { label: "Classe C", value: "classe-c" },
];

const CAR_YEARS = [
  { label: "2026", value: "2026" },
  { label: "2025", value: "2025" },
  { label: "2024", value: "2024" },
  { label: "2023", value: "2023" },
  { label: "2022", value: "2022" },
];

const CAR_COLORS = [
  { label: "Noir", value: "black" },
  { label: "Blanc", value: "white" },
  { label: "Gris", value: "gray" },
  { label: "Bleu", value: "blue" },
  { label: "Rouge", value: "red" },
];

export function RegisterScreen({ onNavigate }: Props) {
  const [role, setRole] = useState<"client" | "driver">("client");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [payment, setPayment] = useState<"card" | "cash">("card");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");
  const [carBrand, setCarBrand] = useState("");
  const [carModel, setCarModel] = useState("");
  const [carYear, setCarYear] = useState("");
  const [carColor, setCarColor] = useState("");
  const [loading, setLoading] = useState(false);
  const setUser = useAppStore((s) => s.setUser);
  const [showPassword, setShowPassword] = useState(false);
  const [driverRegistration, setDriverRegistration] = useState("");
  console.log("role", role);
  async function handleRegister() {
    if (!name || !email || !phone || !password) {
      Alert.alert("Erreur", "Remplissez tous les champs");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Erreur", "Mot de passe trop court (6 min)");
      return;
    }
    setLoading(true);
    try {
      const user = await registerUser({
        email,
        password,
        name,
        phone,
        role,
        payment,
      });
      setUser(user);
      if (role === "driver") onNavigate("driverOnboarding");
      else onNavigate("clientHome");
    } catch (err: any) {
      Alert.alert("Erreur", err.message || "Inscription impossible");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.white }}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 20 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <TouchableOpacity
            onPress={() => onNavigate("login")}
            hitSlop={20}
            style={{ marginTop: 10 }}
          >
            <Ionicons name="arrow-back" size={24} color={C.navy} />
          </TouchableOpacity>
          <View>
            <Text
              style={{
                fontFamily: F.semi,
                color: C.navy,
                fontSize: 20,
                marginBottom: 4,
                textAlign: "center",
              }}
            >
              {role == "client" ? "Créer un compte" : "Devenir chauffeur"}
            </Text>
            <Text
              style={{
                fontFamily: F.regular,
                color: C.slateText,
                fontSize: 12,
                marginBottom: 24,
              }}
            >
              {role == "client"
                ? " Choisissez votre rôle pour commencer"
                : "Rejoignez GOKAZ et gagnez de l'argent\nFournissez les informations ci-dessous"}
            </Text>
          </View>

          <View />
        </View>

        {/* Role selector */}

        <View style={{ gap: 12 }}>
          {ROLES.map((r) => (
            <TouchableOpacity
              key={r.k}
              onPress={() => setRole(r.k)}
              activeOpacity={0.85}
              style={{
                height: 65,
                paddingHorizontal: 18,
                borderRadius: 10,
                backgroundColor: role === r.k ? "#F8F4FF" : C.white,
                borderWidth: 1,
                borderColor: role === r.k ? "#DDD2FF" : C.lightGray,
                flexDirection: "row",
                alignItems: "center",
                shadowColor: "#170A3D",
                shadowOpacity: role === r.k ? 0.08 : 0.03,
                shadowRadius: 10,
                shadowOffset: { width: 0, height: 4 },
                elevation:  1,
              }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 999,
                  marginRight: 16,
                  backgroundColor: role === r.k ? "transparent" : C.lightGray,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name={r.icon} size={24} color={C.purple} />
              </View>

              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontFamily: F.semi,
                    color: role === r.k ? C.purple : C.navy,
                    fontSize: 14,
                    marginBottom: 4,
                  }}
                >
                  {r.title}
                </Text>
                <Text
                  style={{
                    fontFamily: F.regular,
                    color: C.slateText,
                    fontSize: 13,
                  }}
                >
                  {r.sub}
                </Text>
              </View>

              <View
                style={{
                  width: 21,
                  height: 21,
                  borderRadius: 999,
                  borderWidth: role === r.k ? 0 : 1,
                  borderColor: "#E7E2EF",
                  backgroundColor: role === r.k ? C.purple : C.white,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {role === r.k && (
                  <Text style={{ color: C.white, fontSize: 12 }}>✓</Text>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <Text
          style={{
            fontFamily: F.bold,
            color: C.navy,
            fontSize: 13,
            marginVertical: 13,
          }}
        >
          Intormations personnelles
        </Text>

        <Input
          label="Nom complet"
          value={name}
          onChange={setName}
          placeholder="Votre nom complet"
          icon="person-outline"
        />
        <Input
          label="Email"
          value={email}
          onChange={setEmail}
          placeholder="votre@email.com"
          keyboard="email-address"
          icon="mail-outline"
        />
        <Input
          label="Téléphone"
          value={phone}
          onChange={setPhone}
          placeholder="+590 6 90 12 34 56"
          keyboard="phone-pad"
          icon="call-outline"
        />
        <Input
          label="Mot de passe"
          value={password}
          onChange={setPassword}
          placeholder="Créer un mot de passe"
          secure={!showPassword}
          icon="lock-closed-outline"
          onRightPress={() => setShowPassword(!showPassword)}
          rightIcon={showPassword ? "eye-outline" : "eye-off-outline"}
        />

        {role === "client" && (
          <>
            <Text
              style={{
                fontFamily: F.bold,
                color: C.navy,
                fontSize: 13,
              }}
            >
              Mode de paiement (Client uniquement)
            </Text>
            <View style={{ marginBottom: 20, marginTop: 12 }}>
              <View
                style={{
                  paddingHorizontal: 14,
                  minHeight: 55,

                  borderRadius: 10,
                  backgroundColor: payment === "card" ? "#F8F4FF" : C.white,
                  borderWidth: 1,
                  borderColor: payment === "card" ? "#DDD2FF" : C.lightGray,
                  shadowColor: "#170A3D",
                  shadowOpacity: payment === "card" ? 0.08 : 0.03,
                  shadowRadius: 10,
                  shadowOffset: { width: 0, height: 4 },
                  elevation:  1,
                }}
              >
                <TouchableOpacity
                  onPress={() => setPayment("card")}
                  activeOpacity={0.85}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: payment === "card" ? 14 : 0,
                    height: 55,
                  }}
                >
                  <Ionicons name="card-outline" size={30} color={ payment=="card"?C.purple:C.navy} />
                  <Text
                    style={{
                      flex: 1,
                      marginLeft: 14,
                      fontFamily: F.semi,
                      color:  payment=="card"?C.purple:C.navy,
                      fontSize: 16,
                    }}
                  >
                    Carte bancaire
                  </Text>
                  <View
                    style={{
                      width: 21,
                      height: 21,
                      borderRadius: 999,
                      borderWidth: payment === "card" ? 0 : 1,
                      borderColor: "#E7E2EF",
                      backgroundColor: payment === "card" ? C.purple : C.white,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {payment === "card" && (
                      <Text style={{ color: C.white, fontSize: 12 }}>✓</Text>
                    )}
                  </View>
                </TouchableOpacity>

                {payment === "card" && (
                  <View>
                    <Input
                      label="Numéro de carte"
                      value={cardNumber}
                      onChange={setCardNumber}
                      placeholder="1234 5678 9012 3456"
                      keyboard="number-pad"
                      icon="card-outline"
                      style={{
                        minHeight: 44,
                        borderWidth: 0,
                        borderRadius: 8,
                        backgroundColor: C.white,
                      }}
                    />

                    <View style={{ flexDirection: "row", gap: 14 }}>
                      <View style={{ flex: 1 }}>
                        <Input
                          label="Date d’expiration"
                          value={cardExpiry}
                          onChange={setCardExpiry}
                          placeholder="MM/AA"
                          keyboard="number-pad"
                          icon="calendar-outline"
                          style={{
                            minHeight: 44,
                            borderWidth: 0,
                            borderRadius: 8,
                            backgroundColor: C.white,
                          }}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Input
                          label="CVV"
                          value={cardCvv}
                          onChange={setCardCvv}
                          placeholder="123"
                          keyboard="number-pad"
                          secure
                          icon="lock-closed-outline"
                          style={{
                            minHeight: 44,
                            borderWidth: 0,
                            borderRadius: 8,
                            backgroundColor: C.white,
                          }}
                        />
                      </View>
                    </View>

                    <Input
                      label="Nom sur la carte"
                      value={cardName}
                      onChange={setCardName}
                      placeholder="Nom complet tel qu’il apparait sur la carte"
                      icon="person-outline"
                    />
                  </View>
                )}
              </View>

              <TouchableOpacity
                onPress={() => setPayment("cash")}
                activeOpacity={0.85}
                style={{
                  minHeight: 55,
                  marginTop: 12,
                  paddingHorizontal: 14,
                  borderRadius: 10,
                  backgroundColor: C.white,
                  borderWidth: 1,
                  borderColor: payment === "cash" ? "#DDD2FF" : C.lightGray,
                  flexDirection: "row",
                  alignItems: "center",
                  shadowColor: "#170A3D",
                  shadowOpacity: payment === "cash" ? 0.08 : 0.03,
                  shadowRadius: 10,
                  shadowOffset: { width: 0, height: 4 },
                  elevation: 1,
                }}
              >
                <Ionicons
                  name="cash-outline"
                  size={31}
                  color={payment === "cash" ? C.purple : C.black}
                />
                <Text
                  style={{
                    flex: 1,
                    marginLeft: 14,
                    fontFamily: F.semi,
                    color: C.navy,
                    fontSize: 16,
                  }}
                >
                  Espèces
                </Text>
                <View
                  style={{
                    width: 21,
                    height: 21,
                    borderRadius: 999,
                    borderWidth: payment === "cash" ? 0 : 1,
                    borderColor: "#E7E2EF",
                    backgroundColor: payment === "cash" ? C.purple : C.white,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {payment === "cash" && (
                    <Text style={{ color: C.white, fontSize: 12 }}>✓</Text>
                  )}
                </View>
              </TouchableOpacity>
            </View>
          </>
        )}

        {role === "driver" && (
          <>
            <Text
              style={{
                fontFamily: F.bold,
                color: C.navy,
                fontSize: 13,
                marginBottom: 15,
              }}
            >
              Informations sur le véhicule
            </Text>
            <View style={{ marginBottom: 6, gap: 14 }}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    color: C.black,
                    marginBottom: 6,
                    letterSpacing: 0.8,
                  }}
                >
                  {"Marque"}
                </Text>
                <Dropdown
                  label="Marque"
                  value={carBrand}
                  onChange={setCarBrand}
                  placeholder="Choisir la marque"
                  options={CAR_BRANDS}
                />
              </View>

              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    color: C.black,
                    marginBottom: 6,
                    letterSpacing: 0.8,
                  }}
                >
                  {"Modèle"}
                </Text>

                <Dropdown
                  label="Modèle"
                  value={carModel}
                  onChange={setCarModel}
                  placeholder="Choisir le modèle"
                  options={CAR_MODELS}
                />
              </View>

              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    color: C.black,
                    marginBottom: 6,
                    letterSpacing: 0.8,
                  }}
                >
                  {"Année"}
                </Text>

                <Dropdown
                  label="Année"
                  value={carYear}
                  onChange={setCarYear}
                  placeholder="Choisir l’année"
                  options={CAR_YEARS}
                />
              </View>

              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    color: C.black,
                    marginBottom: 6,
                    letterSpacing: 0.8,
                  }}
                >
                  {"Couleur"}
                </Text>

                <Dropdown
                  label="Couleur"
                  value={carColor}
                  onChange={setCarColor}
                  placeholder="Choisir la couleur"
                  options={CAR_COLORS}
                />
              </View>

              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    color: C.black,
                    marginBottom: 6,
                    letterSpacing: 0.8,
                  }}
                >
                  {"Immatriculation"}
                </Text>

                <View style={{ width: "65%" }}>
                  <Input
                    value={driverRegistration}
                    onChange={setDriverRegistration}
                    placeholder="Ex : AA-123-BB"
                  />
                </View>
              </View>
            </View>

            <View
              style={{
                marginBottom: 20,
                marginTop: 4,
                paddingHorizontal: 10,
                paddingVertical: 12,
                borderRadius: 14,
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: C.white,
                shadowOpacity: 0.12,
                shadowRadius: 2,
                shadowOffset: { width: 0, height: 2 },
                elevation: 1,
                borderWidth: 1,
                shadowColor: C.darkGray,
                borderColor: C.lightGray,
              }}
            >
              <View
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 40,
                  borderWidth: 1,
                  borderColor: C.purple,
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 10,
                }}
              >
                <Ionicons name="information" size={20} color={C.purple} />
              </View>
              <Text
                style={{
                  flex: 1,
                  fontFamily: F.regular,
                  fontSize: 11,
                  lineHeight: 22,
                  color: C.slateText,
                }}
              >
                En cliquant sur “Créer mon compte”, vous allez être amené à nous
                envoyer des documents par email pour vérification et validation
                de votre compte.
              </Text>
            </View>
          </>
        )}

        <Btn
          title="Créer mon compte"
          onPress={handleRegister}
          variant="orange"
          loading={loading}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
