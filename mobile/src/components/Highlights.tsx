import { useState } from "react";
import { Image, View, useWindowDimensions } from "react-native";
import { colors as c } from "../theme";
import { CampusArt, Coin } from "./Art";
import { goldImage, jackpotImage } from "./illustrations";
import { between, Icon, Label, row, Tap, useWide } from "./ui";
import { Campus, TaskSheet } from "./Tasks";
import type { Activity } from "../api/types";

export function Balance({ balance, campus }: { balance: number; campus: Campus }) {
  const wide = useWide();
  const small = useWindowDimensions().width < 380;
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
        style={{ position: "absolute", right: 0, bottom: 0, width: small ? "58%" : "62%", height: "100%" }}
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
        {campus && (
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
              {campus.level === "Gold" ? (
                <Image source={goldImage} accessible={false} style={{ width: 17, height: 17 }} />
              ) : (
                <Icon name="crown" color="#d88808" size={17} />
              )}
              <Label weight="heavy" color="#815006" size={13}>
                {campus.level}
              </Label>
            </View>
            <View style={{ gap: 6, marginTop: wide ? 8 : 3, maxWidth: 240 }}>
              <View style={{ backgroundColor: "#ffffff40", height: 7, borderRadius: 6 }}>
                <View
                  style={{
                    height: 7,
                    width: `${campus.progress * 100}%`,
                    backgroundColor: "#c0f372",
                    borderRadius: 6,
                  }}
                />
              </View>
              <Label color="#ebfff4" size={wide ? 14 : 12} weight="bold">
                {campus.next ? `${campus.next} için ${campus.remaining} puan` : "En yüksek seviyedesin!"}
              </Label>
            </View>
          </>
        )}
      </View>
    </View>
  );
}
export function Streak({ series }: { series: NonNullable<Campus>["series"] }) {
  const wide = useWide();
  const progress = series.count ? ((series.count - 1) % 7) + 1 : 0;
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
            {series.count ? series.count + " günlük seri" : "Serini başlat"}
          </Label>
        </View>
        <Label color="#9e5316" weight="heavy" size={13}>
          {progress === 7 ? "Bonus alındı" : "7. gün +50"}
        </Label>
      </View>
      <View style={{ ...between, gap: 0 }}>
        {Array.from({ length: 7 }, (_, i) => {
          const done = i < progress;
          const current = !series.today && i === progress;
          return (
            <View
              key={i}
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
export function Jackpot({ task, campus }: { task: Activity; campus: NonNullable<Campus> }) {
  const [open, setOpen] = useState(false);
  const wide = useWide();
  const giftSize = wide ? 94 : 68;
  const info = campus.details[task.code];
  return (
    <>
      <Tap
        onPress={() => setOpen(true)}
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
            {task.title}
          </Label>
          <Label weight="bold" color={c.purple} size={13}>
            {info.done ? "Bugün tamamlandı" : `+${info.award} puan · Gece yarısına kadar`}
          </Label>
        </View>
        <Icon name="chevron-right" color={c.purple} />
      </Tap>
      {open && <TaskSheet task={task} campus={campus} close={() => setOpen(false)} />}
    </>
  );
}
