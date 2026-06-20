import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  Dimensions,
  FlatList,
  StatusBar,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { GokazLogo } from "@/components/ui";
import { BottomTab } from "@/components/shared/BottomTab";
import { User } from "@/types";
import { C, F } from "@/constants/theme";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 10) / 2;
const HERO_WIDTH = width - 32;

// ─── Types ───────────────────────────────────────────────────────
interface Props {
  onNavigate: (screen: string) => void;
  user: User | null;
}

// ─── Données statiques ───────────────────────────────────────────
const ADVANTAGES = [
  {
    icon: "stopwatch-outline",
    title: "Trajets rapides",
    sub: "10-30 minutes",
    color: C.purple,
  },
  {
    icon: "shield-checkmark-outline",
    title: "Paiement sécurisé",
    sub: "100% sécurisé",
    color: C.orange,
  },
  {
    icon: "headset-outline",
    title: "Support 24/7",
    sub: "Toujours là\npour vous",
    color: C.purple,
  },
] as const;

const SERVICES = [
  {
    id: "restaurants",
    img: require("@/assets/images/food.png"),
    label: "Restaurants",
    sub: "Vos plats préférés\nlivrés vite",
    tint: "#FFF3EC",
    badgeBg: "#FFE1D2",
    badgeText: C.orange,
  },
  {
    id: "courses",
    img: require("@/assets/images/basket.png"),
    label: "Courses",
    sub: "Livraison en quelques minutes\nRestez connectés !",
    tint: "#F1F8F2",
    badgeBg: "#D7F2DC",
    badgeText: "#2F9D58",
  },
] as const;


const HERO_SLIDES = [
  {
    id: 1,
    image: require("@/assets/images/header-woman.png.jpeg"),
    title: "Tout ce dont\nvous avez besoin,",
    accent: "en quelques\nminutes.",

    bullets: [
      "Livraison ultra-rapide",
      "Trajets fiables",
      "Courses du quotidien",
    ],
  },
  {
    id: 2,
    image: require("@/assets/images/home_slider3.jpeg"),

    title: "vos envies,",
    heading: "Livrer",
    disableLogo: true,
    accent: "sans attendre.",
    bullets: [
      "Restaurants, courses,",
      "colis et bien plus",
      "livrés chez vous.",
    ],
  },
  {
    id: 3,
    disableLogo: true,
    image: require("@/assets/images/home_slider2.jpeg"),
    title: "Déplacez-voust\nautrement en\nGuadeloupe",
    bullets: ["Restaurants, courses,\ncolis et bien plus\nlivrés chez vous."],
  },
] as const;
const HERO_STRIDE = HERO_WIDTH + 16;

// ─── Composant principal ─────────────────────────────────────────
export function ClientHomeScreen({ onNavigate, user }: Props) {
  const firstName = user?.name?.split(" ")[0] || "vous";
  const initial = user?.name?.[0]?.toUpperCase() || "?";
  const [heroIndex, setHeroIndex] = React.useState(0);


  const heroRef = React.useRef<FlatList>(null);

  React.useEffect(() => {
    const id = setInterval(() => {
      setHeroIndex((prev) => {
        const next = (prev + 1) % HERO_SLIDES.length;
        heroRef.current?.scrollToOffset({
          offset: HERO_STRIDE * next,
          animated: true,
        });
        return next;
      });
    }, 3000);
    return () => clearInterval(id);
  }, []);

  return (
    <View style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />
      {/* ── Header ── */}
      <SafeAreaView 
      edges={["top"]}
      style={s.headerWrap}>
        <View style={s.header}>
          {/* Localisation */}
          <View style={s.locationRow}>
            <Ionicons
              name="location"
              size={20}
              color={C.purple}
              style={s.locationIcon}
            />
            <View style={s.locationTexts}>
              <View style={s.locationLabelRow}>
                <Text style={s.locationLabel}>Où allons-nous ?</Text>
                <Ionicons
                  name="caret-down"
                  size={15}
                  color={C.navy}
                  style={s.chevron}
                />
              </View>
              <Text style={s.locationValue} numberOfLines={1}>
                Rue Victor Hugo, Pointe-à-Pitre 97110
              </Text>
            </View>
          </View>

          {/* Actions droite */}
          <View style={s.headerActions}>
            <View style={s.bellBtn}>
              <Ionicons
                name="notifications-outline"
                size={20}
                color={C.black}
              />
              <View style={s.badge}>
                <Text style={s.badgeText}>2</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => onNavigate("profile")}
              style={s.avatarBtn}
            >
              <Text style={s.avatarText}>{initial}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        {/* ── Hero banner ── */}
          <View style={s.heroWrap}>
          <FlatList
            ref={heroRef}
            horizontal
            scrollEnabled={false}
            data={HERO_SLIDES}
            keyExtractor={(item) => item.id.toString()}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.heroSlider}
            snapToInterval={HERO_STRIDE}
            decelerationRate="fast"
            onMomentumScrollEnd={(event) => {
              const nextIndex = Math.round(
                event.nativeEvent.contentOffset.x / HERO_STRIDE,
              );
              setHeroIndex(
                Math.min(Math.max(nextIndex, 0), HERO_SLIDES.length - 1),
              );
            }}
            renderItem={({ item,index }) => (
              <View style={s.hero}>
                <Image
                  source={item.image}
                  style={s.heroImage}
                  resizeMode="cover"
                />

                <View style={s.heroContent}>
                  <View style={{ flex: 1, height: "100%" }}>
                    {/* {!item?.disableLogo && <GokazLogo size={23} />} */}
                    {item?.heading && (
                      <Text style={{ ...s.heroTitle, color: C.purple }}>
                        {item.heading}
                      </Text>
                    )}
                    <Text style={{...s.heroTitle,color:index==2?C.white:C.navy,}}>{item.title}</Text>
                    {item.accent && (
                      <Text style={s.heroAccent}>{item.accent}</Text>
                    )}
                    <View style={s.heroBullets}>
                      {item.bullets.map((line: string) => (
                        <Text key={line} style={{...s.heroBullet,
                          color:index==2?C.white:C.navy

                        }}>
                          • {line}
                        </Text>
                      ))}
                    </View>
                  </View>
                  <View style={s.heroDots}>
                    {HERO_SLIDES.map((slide, index) => (
                      <View
                        key={slide.id}
                        style={[
                          s.heroDot,
                          index === heroIndex && s.heroDotActive,
                        ]}
                      />
                    ))}
                  </View>
                </View>
              </View>
            )}
          />
        </View>

        {/* ── Services row 1 ── */}
        <View style={s.primaryServices}>
          {/* Se déplacer — actif */}
          <TouchableOpacity
            onPress={() => onNavigate("clientRide")}
            activeOpacity={0.85}
            style={s.rideCard}
          >
            <Image
              source={require("@/assets/images/car.png")}
              style={s.rideImage}
              resizeMode="contain"
            />
            <View style={s.primaryServiceCopy}>
              <Text style={{ ...s.rideTitle, color: C.purple }}>
                Se déplacer
              </Text>
              <Text style={s.rideSub}>{"Trajets rapides\net sûrs"}</Text>
            </View>
            <View style={s.rideArrow}>
              <Ionicons name="arrow-forward" size={25} color={C.white} />
            </View>
          </TouchableOpacity>

          {/* Livrer — bientôt */}
          <View style={s.deliveryCard}>
            <Image
              source={require("@/assets/images/lock_back.png")}
              style={s.deliveryImage}
              resizeMode="contain"
            />
            <View style={s.deliveryCopy}>
              <Text style={s.rideTitle}>Livrer</Text>
              <View style={s.deliveryBadge}>
                <Text style={s.deliveryBadgeText}>Bientôt disponible</Text>
              </View>
              <Text style={s.rideSub}>{"Restaurants, courses\net plus"}</Text>
            </View>
            <View style={s.deliveryLock}>
              <Ionicons name="lock-closed-outline" size={20} color={C.purple} />
            </View>
          </View>
        </View>

        {/* ── Services row 2 ── */}
        <FlatList
          horizontal
          data={SERVICES}
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.servicesList}
          ItemSeparatorComponent={() => <View style={s.serviceGap} />}
          renderItem={({ item }) => (
            <View style={[s.serviceCard, { backgroundColor: item.tint }]}>
              <Image
                source={item.img}
                style={s.serviceImage}
                resizeMode="contain"
              />
              <View style={s.serviceCopy}>
                <Text style={s.serviceTitle}>{item.label}</Text>
                <View
                  style={[s.serviceBadge, { backgroundColor: item.badgeBg }]}
                >
                  <Text style={[s.serviceBadgeText, { color: item.badgeText }]}>
                    Bientôt disponible
                  </Text>
                </View>
                <Text numberOfLines={2} style={s.serviceSub}>
                  {item.sub}
                </Text>
              </View>
              <View style={s.serviceLock}>
                <Ionicons name="lock-closed" size={17} color="#8C8498" />
              </View>
            </View>
          )}
        />

        {/* ── Avantages ── */}
        <View style={s.advantages}>
          {ADVANTAGES.map((a, index) => (
            <React.Fragment key={a.title}>
              <View style={s.advantageItem}>
                <View style={[s.advantageCircle, { backgroundColor: a.color }]}>
                  <Ionicons name={a.icon} size={20} color={C.white} />
                </View>
                <View style={s.advantageCopy}>
                  <Text
                  // numberOfLines={1}
                   style={s.advantageTitle}>{a.title}</Text>
                  <Text 
                   numberOfLines={1}
                  style={s.advantageSub}>{a.sub}</Text>
                </View>
              </View>
              {index < ADVANTAGES.length - 1 && (
                <View style={s.advantageDivider} />
              )}
            </React.Fragment>
          ))}
        </View>

        {/* ── Promo banner ── */}
        <View style={s.promo}>
          {/* Texte gauche */}
          <View style={s.promoLeft}>
            <View
              style={{ flexDirection: "row", gap: 10, alignItems: "center" }}
            >
              <Text style={s.promoLine1}>Profitez de</Text>
              <Text style={s.promoDiscount}>-20%</Text>
            </View>

            <Text style={s.promoLine2}>
              {"sur votre premier trajet\navec GOKAZ !"}
            </Text>
            <View style={s.promoActions}>
              <TouchableOpacity
                onPress={() => onNavigate("clientRide")}
                style={s.promoBtn}
              >
                <Text style={s.promoBtnText}>J'en profite</Text>
              </TouchableOpacity>
            </View>
          </View>
          {/* Image voiture droite */}
          <Image
            source={require("@/assets/images/discount_box.png")}
            style={s.promoCar}
            resizeMode="contain"
          />
        </View>
      </ScrollView>

      {/* ── Bottom Tab ── */}
      <BottomTab active="home" onNavigate={onNavigate} />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.white },

  // Header
  headerWrap: { backgroundColor: C.white },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  locationRow: { flex: 1, flexDirection: "row" },
  locationIcon: { marginRight: 10 },
  locationTexts: { flex: 1 },
  locationLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 3,
  },
  locationLabel: { fontFamily: F.medium, color: C.navy, fontSize: 16 },
  locationValue: { fontFamily: F.regular, color: C.black, fontSize: 10 },
  chevron: { marginLeft: 6, marginTop: 1 },
  headerActions: { flexDirection: "row", gap: 12, marginLeft: 8 },
  bellBtn: {
    position: "relative",
    width: 45,
    height: 38,
    borderRadius: 10,
    backgroundColor: C.white,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Platform.OS=="ios"? C.darkGray + "40":C.black,
    shadowOpacity: 2,
    shadowRadius: 6,
    shadowOffset: { width: 1, height: 5 },
    elevation: 1,
  },
  badge: {
    position: "absolute",
    top: -5,
    right: -5,
    backgroundColor: C.orange,
    borderRadius: 999,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { fontFamily: F.bold, color: C.white, fontSize: 9 },
  avatarBtn: {
    width: 38,
    height: 38,
    borderRadius: 999,
    backgroundColor: C.white,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: C.purple,
  },
  avatarText: { fontFamily: F.black, color: C.purple, fontSize: 17 },

  // Hero
  heroWrap: {
    position: "relative",
    marginBottom: 16,
  },
  heroSlider: {
    paddingHorizontal: 16,
  },
  hero: {
    width: HERO_WIDTH,
    marginRight: 16,
    marginTop: 12,
    marginBottom: 0,
    borderRadius: 18,
    overflow: "hidden",
    height: 240,
  },
  heroImage: {
    position: "absolute",
    top: 0,
    right: 0,
    width: "100%",
    height: "100%",
  },
  heroFade: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255,255,255,0.56)",
  },
  heroContent: {
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
    paddingHorizontal: 22,
    paddingVertical: 22,
    justifyContent: "space-between",
    flex: 1,
    // backgroundColor:"red"
  },
  heroTitle: {
    fontFamily: F.bold,
    color: C.navy,
    fontSize: 20,
    lineHeight:24
    // marginTop: 10,
  },
  heroAccent: {
    fontFamily: F.semi,
    color: C.orange,
    fontSize: 20,
  },
  heroBullets: { marginTop: 10 },
  heroBullet: {
    fontFamily: F.regular,
    color: C.navy,
    fontSize: 12,
    lineHeight: 20,
  },
  heroDots: {
    // position: "absolute",
    // left: 32,
    bottom: -10,
    flexDirection: "row",
    gap: 8,
  },
  heroDot: {
    width: 12,
    height: 6,
    borderRadius: 999,
    backgroundColor: "#DDDDE6",
  },
  heroDotActive: {
    width: 24,
    backgroundColor: C.purple,
  },

  // Row
  row: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 12,
  },

  // Primary Services
  primaryServices: { paddingHorizontal: 16, gap: 14, marginBottom: 12 },
  rideCard: {
    height: 110,
    borderRadius: 15,
    overflow: "hidden",
    backgroundColor: "#F0E4FF",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    position: "relative",
  },
  rideSun: {
    position: "absolute",
    left: 102,
    top: 24,
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: C.orange,
  },
  rideImage: { width: 150, height: 124, zIndex: 1, marginLeft: -10 },
  primaryServiceCopy: { flex: 1, marginLeft: 16 },
  rideTitle: { fontFamily: F.semi, color: C.black, fontSize: 18 },
  rideSub: { fontFamily: F.regular, color: C.navy, fontSize: 11 },
  rideArrow: {
    width: 35,
    height: 35,
    borderRadius: 999,
    backgroundColor: C.orange,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  deliveryCard: {
    height: 110,
    borderRadius: 15,
    overflow: "hidden",
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.lightGray,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    shadowColor: C.darkGray,
    shadowOpacity: 0.05,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 5 },
    elevation: 1,
  },
  deliveryImage: { width: 100, height: 124, marginRight: 20 },
  deliveryCopy: { flex: 1 },
  deliveryTitle: {
    fontFamily: F.black,
    color: C.navy,
    fontSize: 26,
    lineHeight: 32,
    marginBottom: 8,
  },
  deliveryBadge: {
    borderRadius: 999,
    backgroundColor: C.purple + "22",
    paddingHorizontal: 10,
    paddingVertical: 2,
    alignSelf: "flex-start",
    marginBottom: 5,
  },
  deliveryBadgeText: { fontFamily: F.medium, color: C.purple, fontSize: 12 },
  deliverySub: {
    fontFamily: F.regular,
    color: C.navy,
    fontSize: 18,
    lineHeight: 26,
  },
  deliveryLock: {
    width: 40,
    height: 40,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#ECE8F2",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: C.white,
    marginLeft: 10,
  },

  // Cards
  card: {
    width: CARD_WIDTH,
    borderRadius: 20,
    padding: 14,
    overflow: "hidden",
    minHeight: 150,
  },
  cardPurple: { backgroundColor: C.purple },
  cardGray: { backgroundColor: C.grayCard },
  cardTall: { minHeight: 180 },

  cardImgLeft: {
    position: "absolute",
    bottom: 10,
    left: -10,
    width: 110,
    height: 80,
    opacity: 0.85,
  },
  cardImgCenter: {
    alignSelf: "center",
    width: 90,
    height: 70,
    marginBottom: 6,
    opacity: 0.7,
  },
  cardImgTop: {
    width: "100%",
    height: 90,
    borderRadius: 12,
    marginBottom: 8,
    opacity: 0.7,
  },

  cardTextRight: { marginLeft: 80, paddingRight: 24 },
  cardTitleWhite: {
    fontFamily: F.bold,
    color: C.white,
    fontSize: 15,
    marginBottom: 4,
  },
  cardSubWhite: { fontFamily: F.regular, color: "#D4BEFF", fontSize: 12 },
  cardTitleGray: {
    fontFamily: F.bold,
    color: "#1F1F2E",
    fontSize: 14,
    marginBottom: 4,
  },
  cardSubGray: {
    fontFamily: F.regular,
    color: C.grayText,
    fontSize: 11,
    lineHeight: 16,
  },
  cardBottomRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 4,
  },

  arrowCircle: {
    position: "absolute",
    bottom: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#ffffff25",
    alignItems: "center",
    justifyContent: "center",
  },
  lockIcon: { position: "absolute", bottom: 12, right: 12, fontSize: 16 },

  soonBadge: {
    backgroundColor: "#E5E7EB",
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: "flex-start",
    marginBottom: 4,
  },
  soonText: { fontFamily: F.medium, color: "#6B7280", fontSize: 10 },

  servicesList: { paddingHorizontal: 16, paddingBottom: 12 },
  serviceGap: { width: 12 },
  serviceCard: {
    width: width / 1.6,
    height: 150,
    borderRadius: 16,
    padding: 10,
    overflow: "hidden",
    flexDirection: "row",
    position: "relative",
    gap: 5,
  },
  serviceImage: { width: 95, height: 110 },
  serviceCopy: { flex: 1, paddingLeft: 8, paddingTop: 4 },
  serviceTitle: {
    fontFamily: F.semi,
    color: C.navy,
    fontSize: 16,
    marginBottom: 6,
  },
  serviceBadge: {
    borderRadius: 16,
    paddingHorizontal: 9,
    paddingVertical: 2,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  serviceBadgeText: { fontFamily: F.medium, fontSize: 10 },
  serviceSub: {
    fontFamily: F.regular,
    color: C.navy,
    fontSize: 12,
    lineHeight: 17,
  },
  serviceLock: {
    position: "absolute",
    right: 10,
    bottom: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#EADFE0",
    backgroundColor: "#FFFFFF90",
    alignItems: "center",
    justifyContent: "center",
  },

  // Avantages
  advantages: {
    marginHorizontal: 16,
    marginBottom: 20,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 15,
    backgroundColor: C.white,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: C.darkGray,
    shadowOpacity: 0.08,
    shadowRadius: 1,
    shadowOffset: { width: 0, height: 1 },
    elevation: 0.5,
    borderWidth: 1,
    borderColor: C.lightGray,
  },
  advantageItem: { flexDirection: "row", alignItems: "center", width:"31%" },
  advantageCircle: {
    width: 28,
    height: 28,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  advantageIcon: { fontSize: 20, color: C.white },
  advantageCopy: { flex: 1 },
  advantageTitle: { fontFamily: F.semi, color: "#141135", fontSize: 10 },
  advantageSub: {
    fontFamily: F.regular,
    color: "#141135",
    fontSize: 8,
    lineHeight: 15,
    marginTop: 2,
  },
  advantageDivider: {
    width: 1,
    height: 54,
    backgroundColor: "#E6E2EF",
    marginHorizontal: 7,
  },

  // Promo banner
  promo: {
    marginHorizontal: 16,
    borderRadius: 15,
    backgroundColor: "#F0E4FF",
    padding: 15,
    flexDirection: "row",
    overflow: "hidden",
    height: 120,
  },
  promoLeft: { flex: 1, marginTop: -10 },
  promoLine1: { fontFamily: F.semi, color: C.black, fontSize: 13 },
  promoDiscount: {
    fontFamily: F.semi,
    color: C.orange,
    fontSize: 25,
  },
  promoLine2: {
    fontFamily: F.regular,
    color: C.black,
    fontSize: 11,
    marginTop: -2,
  },
  promoActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  promoBtn: {
    backgroundColor: C.orange,
    borderRadius: 6,
    paddingHorizontal: 13,
    paddingVertical: 3,
    marginTop: 4,
  },
  promoBtnText: { fontFamily: F.semi, color: C.white, fontSize: 12 },
  promoRight: {
    width: 110,
    alignItems: "flex-end",
    justifyContent: "flex-end",
  },
  promoCar: {
    width: width / 2,
    height: 130,
    marginTop: -20,
    marginRight: -10,
  },
});
