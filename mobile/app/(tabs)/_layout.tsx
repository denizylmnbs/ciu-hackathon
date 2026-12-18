import { useQuery } from "@tanstack/react-query";
import { api } from "../../src/api/endpoints";
import { allows } from "../../src/api/preview";
import { router, Slot, usePathname } from "expo-router";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../src/auth/AuthContext";
import { Logo } from "../../src/components/Art";
import { between, Icon, Label, row, Tap, useWide } from "../../src/components/ui";
import { colors as c } from "../../src/theme";

const tabs = [
  ["/", "Ana sayfa", "home"],
  ["/activities", "Görevler", "clipboard-check"],
  ["/scan", "QR Tara", "qrcode-scan"],
  ["/rewards", "Ödüller", "gift"],
  ["/community", "Topluluk", "account-group"],
];

export default function TabsLayout() {
  const me = useQuery({ queryKey: ["me"], queryFn: api.me });
  const path = usePathname();
  const wide = useWide();
  const { user } = useAuth();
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
            : { flex: 1, minWidth: 0, alignItems: "center", gap: 4, justifyContent: "flex-end", paddingBottom: 7 }
        }
      >
        <View
          style={
            qr && !wide
              ? {
                  backgroundColor: c.primary,
                  borderRadius: 20,
                  padding: 14,
                  marginTop: -20,
                  borderWidth: 4,
                  borderColor: c.card,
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
        <Label lines={1} style={{ maxWidth: "100%" }} color={wide && qr ? "white" : color} weight="heavy" size={wide ? 15 : 11}>
          {name}
        </Label>
      </Tap>
    );
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.card }}>
      <View style={{ borderBottomWidth: 1, borderColor: c.border }}>
        <View
          style={{
            ...between,
            width: "100%",
            maxWidth: 1192,
            alignSelf: "center",
            paddingHorizontal: wide ? 36 : 18,
            height: wide ? 82 : 63,
          }}
        >
          <Tap onPress={() => router.navigate("/")} style={{ ...row, gap: 6 }}>
            <Logo size={wide ? 39 : 32} />
            <Label weight="black" size={wide ? 25 : 22} color={c.dark} style={{ letterSpacing: -1 }}>
              EcoCampus
            </Label>
          </Tap>
          {wide && <View style={{ ...row, gap: 3 }}>{tabs.filter((t) => t[0] !== "/scan").map(tab)}</View>}
          <View style={{ ...row, gap: wide ? 19 : 12 }}>
            {wide && tab(tabs[2])}
            <Tap label="Fişlerim" onPress={() => router.navigate("/vouchers")} style={{ padding: 5 }}>
              <Icon name="ticket-confirmation-outline" size={25} color={c.text} />
            </Tap>
            <Tap
              label="Profil"
              onPress={() => router.navigate("/profile")}
              style={{
                backgroundColor: "#fde5bb",
                borderRadius: 24,
                width: 40,
                height: 40,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Label weight="heavy" color="#83531d">
                {initials}
              </Label>
            </Tap>
          </View>
        </View>
      </View>
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <Slot />
      </View>
      {!wide && (
        <View
          style={{
            ...between,
            gap: 0,
            alignItems: "stretch",
            paddingTop: 9,
            borderTopWidth: 1,
            borderColor: c.border,
          }}
        >
          {tabs.map(tab)}
        </View>
      )}
    </SafeAreaView>
  );
}
