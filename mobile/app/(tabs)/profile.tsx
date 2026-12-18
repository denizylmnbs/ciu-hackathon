import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { View } from "react-native";
import { api } from "../../src/api/endpoints";
import { useAuth } from "../../src/auth/AuthContext";
import {
  Action,
  Button,
  Failure,
  Heading,
  Label,
  Loading,
  Page,
  panel,
  row,
  Tile,
} from "../../src/components/ui";
import { colors as c } from "../../src/theme";

export default function Profile() {
  const { user, signOut } = useAuth();
  const me = useQuery({ queryKey: ["me"], queryFn: api.me });
  const campus = useQuery({ queryKey: ["campus"], queryFn: api.campus });
  return (
    <Page narrow>
      <Heading title="Profilim" />
      <View style={{ ...panel, gap: 18 }}>
        <View style={row}>
          <Tile name="account-outline" />
          <View style={{ flex: 1 }}>
            <Label weight="black" size={20}>
              {user?.name}
            </Label>
            <Label color={c.muted}>{user?.email}</Label>
          </View>
        </View>
        {me.error ? (
          <Failure error={me.error} />
        ) : me.isPending ? (
          <Loading />
        ) : (
          <Label weight="heavy">Kullanılabilir bakiye · {me.data.balance} EcoPoints</Label>
        )}
        {campus.data && (
          <>
            <Label weight="heavy">
              {campus.data.level} · Toplam {campus.data.earned} EcoPoints kazandın
            </Label>
            <Label color={c.muted}>
              Seviyen toplam kazanımına göre belirlenir. Fiş aldığında seviyen düşmez.
            </Label>
          </>
        )}
        <Action title="Puan geçmişi" onPress={() => router.navigate("/history")} />
        <Action title="Fişlerim" onPress={() => router.navigate("/vouchers")} />
      </View>
      {api.demo && (
        <Label color={c.muted}>
          Demo modundasın. Örnek veriler uygulama yeniden başlatıldığında sıfırlanır.
        </Label>
      )}
      <Button title="Çıkış yap" variant="ghost" onPress={signOut} />
    </Page>
  );
}
