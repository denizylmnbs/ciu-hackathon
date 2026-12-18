import { Tabs } from "expo-router";
import { colors } from "../../src/theme";

// Alt sekmeler. İkon için şimdilik emoji; tasarım gelince değiştirilir.
export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: colors.primary, headerTitleStyle: { color: colors.text } }}>
      <Tabs.Screen name="index" options={{ title: "Ana Sayfa", tabBarLabel: "Ana" }} />
      <Tabs.Screen name="scan" options={{ title: "QR Tara", tabBarLabel: "QR" }} />
      <Tabs.Screen name="rewards" options={{ title: "Fişler", tabBarLabel: "Fişler" }} />
      <Tabs.Screen name="vouchers" options={{ title: "Fişlerim", tabBarLabel: "Fişlerim" }} />
      <Tabs.Screen name="profile" options={{ title: "Profil", tabBarLabel: "Profil" }} />
      <Tabs.Screen name="activities" options={{ title: "Aktiviteler", href: null }} />
      <Tabs.Screen name="community" options={{ title: "Topluluk", href: null }} />
    </Tabs>
  );
}
