import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import Icons from "@expo/vector-icons/MaterialCommunityIcons";
import { NunitoSans_500Medium } from "@expo-google-fonts/nunito-sans/500Medium";
import { NunitoSans_700Bold } from "@expo-google-fonts/nunito-sans/700Bold";
import { NunitoSans_800ExtraBold } from "@expo-google-fonts/nunito-sans/800ExtraBold";
import { NunitoSans_900Black } from "@expo-google-fonts/nunito-sans/900Black";
import { AuthProvider, useAuth } from "../src/auth/AuthContext";
import { Loading } from "../src/components/ui";
import { fonts } from "../src/theme";

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 15000 } } });
function Gate() {
  const { user, loading } = useAuth();
  const [ready, error] = useFonts({
    ...Icons.font,
    [fonts.regular]: NunitoSans_500Medium,
    [fonts.bold]: NunitoSans_700Bold,
    [fonts.heavy]: NunitoSans_800ExtraBold,
    [fonts.black]: NunitoSans_900Black,
  });
  if (loading || (!ready && !error)) return <Loading />;
  return (
    <Stack key={user?.id ?? "guest"} screenOptions={{ headerShown: false, animation: "none" }}>
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
      <Stack.Protected guard={!user}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}
export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <StatusBar style="dark" />
        <Gate />
      </AuthProvider>
    </QueryClientProvider>
  );
}
