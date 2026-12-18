import { useQuery } from "@tanstack/react-query";
import { allows } from "../api/preview";
import { router } from "expo-router";
import { Image, View, useWindowDimensions } from "react-native";
import { colors as c } from "../theme";
import { CampusArt, Coin } from "./Art";
import { jackpotImage, levelImages } from "./illustrations";
import { between, Icon, Label, row, Tap, useWide } from "./ui";
import { api } from "../api/endpoints";

type Progress = Awaited<ReturnType<typeof api.progress>>;

export function Balance({ balance, progress }: { balance: number; progress?: Progress }) {
  const me = useQuery({ queryKey: ["me"], queryFn: api.me });
  const wide = useWide();
  const small = useWindowDimensions().width < 380;
  const target = progress?.nextLevel?.threshold;
  const remaining = target && progress ? Math.max(0, target - progress.verifiedPoints) : 0;
  const percentage = target ? Math.min(100, ((progress?.verifiedPoints ?? 0) / target) * 100) : 100;
  return (
    <View
      style={{
        backgroundColor: "#077551",
        borderRadius: 24,
        overflow: "hidden",
        justifyContent: "center",
        minHeight: wide ? 284 : small ? 184 : 208,
        flexGrow: 1,
      }}
    >
      <View
        style={{
          position: "absolute",
          right: 0,
          bottom: allows(me.data, "student") ? 58 : 0,
          top: 0,
          width: small ? "58%" : "62%",
        }}
      >
        <CampusArt />
      </View>
      <View style={{ padding: wide ? 32 : small ? 16 : 21, gap: wide ? 12 : 7, width: "58%" }}>
        <View style={{ ...row, gap: 7 }}>
          <Coin size={wide ? 26 : 21} />
          <Label color="#e5fff0" weight="heavy" size={wide ? 18 : 15}>
            EcoPoints
          </Label>
        </View>
        <Label
          weight="black"
          color="white"
          size={wide ? 62 : 42}
          style={{ letterSpacing: -1.6, lineHeight: wide ? 70 : 48 }}
        >
          {balance.toLocaleString("tr-TR")}
        </Label>
        {progress && (
          <>
            <View
              style={{
                ...row,
                alignSelf: "flex-start",
                backgroundColor: "#fff2bc",
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 20,
                gap: 4,
              }}
            >
              {levelImages[progress.level] ? (
                <Image source={levelImages[progress.level]} accessible={false} style={{ width: 20, height: 20 }} />
              ) : (
                <Icon name="crown" color="#d88808" size={17} />
              )}
              <Label weight="heavy" color="#815006" size={13}>
                {progress.level}
              </Label>
            </View>
            <View style={{ gap: 6, marginTop: wide ? 8 : 3, maxWidth: 240 }}>
              <View style={{ backgroundColor: "#ffffff40", height: 7, borderRadius: 6 }}>
                <View
                  style={{
                    height: 7,
                    width: `${percentage}%`,
                    backgroundColor: "#c0f372",
                    borderRadius: 6,
                  }}
                />
              </View>
              <Label color="#ebfff4" size={wide ? 14 : 12} weight="bold">
                {progress.nextLevel
                  ? `${progress.nextLevel.name} için ${remaining} puan`
                  : "En yüksek seviyedesin!"}
              </Label>
            </View>
          </>
        )}
      </View>
      {allows(me.data, "student") && (
        <Tap
          label="QR okut"
          onPress={() => router.navigate("/scan")}
          style={{
            ...row,
            justifyContent: "center",
            minHeight: 44,
            backgroundColor: c.card,
            marginHorizontal: 16,
            marginBottom: 16,
            borderRadius: 14,
          }}
        >
          <Icon name="qrcode-scan" />
          <Label weight="heavy" color={c.primary}>
            QR okut
          </Label>
        </Tap>
      )}
    </View>
  );
}
export function Streak({ days, award }: { days: number; award: number }) {
  const wide = useWide();
  const progress = Math.min(days, 7);
  return (
    <View
      style={{
        backgroundColor: "#fff6e7",
        borderWidth: 1,
        borderColor: "#f9e6c8",
        paddingHorizontal: wide ? 21 : 16,
        paddingVertical: 16,
        borderRadius: 22,
        gap: 13,
        flexGrow: 1,
        justifyContent: "center",
      }}
    >
      <View style={between}>
        <View style={{ ...row, gap: 5 }}>
          <Icon name="fire" color={c.orange} size={26} />
          <Label weight="black" size={17}>
            {days ? days + " günlük seri" : "Serini başlat"}
          </Label>
        </View>
        <Label color="#9e5316" weight="heavy" size={13}>
          {progress === 7 ? "7 gün tamamlandı" : `7. gün +${award}`}
        </Label>
      </View>
      <View style={{ ...between, gap: 0 }}>
        {["first", "second", "third", "fourth", "fifth", "sixth", "bonus"].map((day, i) => {
          const done = i < progress;
          const current = i === progress;
          return (
            <View
              key={day}
              style={{
                width: 30,
                height: 30,
                borderRadius: 15,
                backgroundColor: done ? c.orange : "#fff",
                alignItems: "center",
                justifyContent: "center",
                borderWidth: current ? 2 : 0,
                borderColor: c.orange,
                borderStyle: current ? "dashed" : "solid",
              }}
            >
              {done ? (
                <Icon name="check-bold" size={17} color="white" />
              ) : i === 6 ? (
                <Icon name="gift" size={18} color={c.orange} />
              ) : (
                <Label weight="heavy" color="#956437">
                  {i + 1}
                </Label>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}
export function Jackpot({ title }: { title: string }) {
  const wide = useWide();
  const giftSize = wide ? 94 : 68;
  return (
    <Tap
      onPress={() => router.navigate({ pathname: "/activities", params: { title } })}
      style={{
        ...row,
        backgroundColor: "#efe9ff",
        padding: wide ? 20 : 14,
        gap: wide ? 15 : 9,
        borderRadius: 22,
        flexGrow: 1,
      }}
    >
      <Image
        source={jackpotImage}
        accessible={false}
        resizeMode="contain"
        style={{ width: giftSize, height: giftSize }}
      />
      <View style={{ flex: 1, gap: 4 }}>
        <View style={{ ...row, gap: 7, flexWrap: "wrap" }}>
          <Label weight="black" color="#59319c" size={wide ? 19 : 16}>
            Eco Jackpot
          </Label>
          <View
            style={{ backgroundColor: c.purple, borderRadius: 9, paddingHorizontal: 7, paddingVertical: 2 }}
          >
            <Label weight="black" size={12} color="white">
              3×
            </Label>
          </View>
        </View>
        <Label weight="heavy" size={15}>
          {title}
        </Label>
        <Label weight="bold" color={c.purple} size={13}>
          Bugünün görevi
        </Label>
      </View>
      <Icon name="chevron-right" color={c.purple} />
    </Tap>
  );
}
