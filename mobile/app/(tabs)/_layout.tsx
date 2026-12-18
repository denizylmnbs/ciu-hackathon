import { useQuery } from "@tanstack/react-query";
import { api } from "../../src/api/endpoints";
import { allows, supportsV1 } from "../../src/api/preview";
import { router, Slot, usePathname } from "expo-router";
import { View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../src/auth/AuthContext";
import { Logo } from "../../src/components/Art";
import { NotificationBell } from "../../src/components/Notifications";
import {
  Button,
  Loading,
  Failure,
  Page,
  between,
  Icon,
  Label,
  row,
  Tap,
  useWide,
} from "../../src/components/ui";
import { colors as c } from "../../src/theme";
import { JuryMenu, JuryScreen, useJury } from "../../src/jury/Jury";

const tabs = [
  ["/", "Ana sayfa", "home"],
  ["/activities", "Görevler", "clipboard-check"],
  ["/scan", "QR Tara", "qrcode-scan"],
  ["/rewards", "Ödüller", "gift"],
  ["/community", "Topluluk", "account-group"],
];

export default function TabsLayout() {
  const me = useQuery({ queryKey: ["me"], queryFn: api.me, staleTime: 0, refetchOnMount: "always" });

  const { signOut, user } = useAuth();
  const dimensions = useWindowDimensions();
  const path = usePathname();
  const wide = useWide();
  const jury = useJury();
  if (jury?.guided) return <JuryScreen />;

  if (me.error || (me.data && (!supportsV1(me.data) || me.data.user.id !== user?.id)))
    return (
      <Page narrow>
        <Failure
          error={me.error ?? new Error("Hesap rolü doğrulanamadı. Sunucunun v1 sürümünü kontrol et.")}
        />
        <Button title="Çıkış yap" onPress={() => void signOut()} />
      </Page>
    );
  if (!me.data) return <Loading />;
  const student = allows(me.data, "student");
  const small = dimensions.width < 380 || dimensions.fontScale > 1.2;
  const wrapTabs = dimensions.width < 350 || dimensions.fontScale > 1.35;
  const initials = user?.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0])
    .join("")
    .toLocaleUpperCase("tr");
  function tab([href, name, icon]: string[]) {
    if (href === "/scan" && allows(me.data, "organizer")) [href, name] = ["/events", "Etkinlikler"];
    if (href === "/scan" && allows(me.data, "staff")) [href, name] = ["/verify", "Fiş tara"];
    const active = path === href || (path === "/vouchers" && href === "/rewards");
    const qr = icon === "qrcode-scan";
    const highlight = !active && ((jury?.live?.stage === "join" && href === "/scan") ||
      (jury?.live?.stage === "reward" && href === "/rewards"));
    const color = active ? c.primary : c.muted;
    return (
      <Tap
        key={href}
        label={name}
        onPress={() => router.navigate(href)}
        style={
          wide
            ? {
                ...row,
                gap: 7,
                paddingHorizontal: 14,
                paddingVertical: 12,
                borderRadius: 14,
                backgroundColor: qr ? c.primary : active ? c.pale : "transparent",
              }
            : {
                flexGrow: 1,
                ...(highlight ? { backgroundColor: c.warnBg, borderRadius: 14, borderWidth: 2, borderColor: "#edaa28" } : {}),
                flexShrink: 1,
                flexBasis: wrapTabs ? "33%" : 0,
                minWidth: 0,
                alignItems: "center",
                gap: 4,
                justifyContent: "flex-end",
                paddingBottom: 7,
              }
        }
      >
        <View
          style={
            qr && !wide
              ? {
                  backgroundColor: c.primary,
                  borderRadius: 20,
                  padding: wrapTabs ? 5 : 14,
                  marginTop: wrapTabs ? 0 : -20,
                  borderWidth: 4,
                  borderColor: highlight ? "#edaa28" : c.card,
                }
              : undefined
          }
        >
          <Icon
            name={icon + (active || qr ? "" : "-outline")}
            color={qr ? "white" : color}
            size={wide ? 21 : qr ? 26 : 24}
          />
        </View>
        <Label
          fit
          lines={wide ? 1 : 2}
          style={{ maxWidth: "100%", textAlign: "center", flexShrink: 1 }}
          color={wide && qr ? "white" : color}
          weight="heavy"
          size={wide ? 15 : 11}
        >
          {name}
        </Label>
      </Tap>
    );
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.card }}>
      {jury && <JuryMenu />}
      <View style={{ borderBottomWidth: 1, borderColor: c.border }}>
        <View
          style={{
            ...between,
            width: "100%",
            maxWidth: 1192,
            alignSelf: "center",
            paddingHorizontal: wide ? 36 : 18,
            minHeight: wide ? 82 : 63,
          }}
        >
          <Tap label="Ana sayfa" onPress={() => router.navigate("/")} style={{ ...row, gap: 6 }}>
            <Logo size={wide ? 39 : 32} />
            {!small && (
              <Label weight="black" size={wide ? 25 : 22} color={c.dark} style={{ letterSpacing: -1 }}>
                EcoCampus
              </Label>
            )}
          </Tap>
          {wide && (
            <View style={{ ...row, gap: 3 }}>
              {tabs
                .filter((t) => t[0] !== "/scan" && (student || (t[0] !== "/rewards" && t[0] !== "/")))
                .map(tab)}
            </View>
          )}
          <View style={{ ...row, gap: wide ? 15 : 6 }}>
            {wide && tab(tabs[2])}
            {student && <NotificationBell key={me.data.user.publicId} userId={me.data.user.publicId} />}
            {student && (
              <Tap label="Fişlerim" onPress={() => router.navigate("/vouchers")} style={{ padding: 10 }}>
                <Icon name="ticket-confirmation-outline" size={25} color={c.text} />
              </Tap>
            )}
            <Tap
              label="Profil"
              onPress={() => router.navigate("/profile")}
              style={{
                backgroundColor: "#fde5bb",
                borderRadius: 24,
                width: 44,
                height: 44,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Label weight="heavy" color="#83531d">
                {initials || "•"}
              </Label>
            </Tap>
          </View>
        </View>
      </View>
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <Slot key={me.data.user.role} />
      </View>
      {!wide && (
        <View
          style={{
            ...between,
            gap: 0,
            alignItems: "stretch",
            flexWrap: wrapTabs ? "wrap" : "nowrap",
            paddingTop: 9,
            borderTopWidth: 1,
            borderColor: c.border,
          }}
        >
          {tabs.filter((t) => student || (t[0] !== "/rewards" && t[0] !== "/")).map(tab)}
        </View>
      )}
    </SafeAreaView>
  );
}
