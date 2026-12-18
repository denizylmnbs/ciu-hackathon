import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Redirect, Slot, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AuthProvider, useAuth } from "../src/auth/AuthContext";
import { Loading } from "../src/components/ui";

const queryClient = new QueryClient();

// Giriş yoksa (auth) grubuna, varsa (tabs) grubuna yönlendirir.
function Gate() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  if (loading) return <Loading />;
  const inAuth = segments[0] === "(auth)";
  if (!user && !inAuth) return <Redirect href="/login" />;
  if (user && inAuth) return <Redirect href="/" />;
  return <Slot />;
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
