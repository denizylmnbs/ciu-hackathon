import React, { createContext, useContext, useRef, useState } from "react";
import { Image, ScrollView, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQueryClient } from "@tanstack/react-query";
import { router, usePathname } from "expo-router";
import type { CampusEvent } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { JURY } from "../config";
import { useLang, setLang } from "../i18n";
import { colors as c } from "../theme";
import { Logo, Coin } from "../components/Art";
import { taskImages, rewardImages } from "../components/illustrations";
import { VoucherQr } from "../components/VoucherQr";
import { AuthForm } from "../components/AuthForm";
import { Button, Label, Tap, Sheet, Icon, between, row } from "../components/ui";
import { start, resume, advance, switchRole, emails, Role, Tour } from "./tour";

type Live = { stage: "create" | "join" | "reward" | "voucher" | "staff" | "used" | "finish"; event?: CampusEvent; code?: string };
function useSession() {
  const { signIn } = useAuth();
  const client = useQueryClient();
  const [tour, setTour] = useState<Tour>();
  const [guided, setGuided] = useState(true);
  const [live, setLive] = useState<Live>();
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);
  async function run(action: () => Promise<Tour | undefined>, guide = true) {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setFailed(false);
    try {
      const result = await action();
      setTour(result);
      setGuided(guide);
      if (!guide) {
        await client.invalidateQueries();
        router.replace("/");
      }
    } catch {
      setFailed(true);
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  return { tour, guided, busy, failed, live, setLive,
    freeLogin: () => { setLive(undefined); setTour(undefined); setGuided(false); },
    restart: () => run(() => { setLive(undefined); return start(signIn); }),
    begin: () => run(async () => {
      const fresh = await start(signIn);
      setLive({stage: "create"});
      return fresh;
    }, false),
    change: (role: Role, stage: Live["stage"]) => run(async () => {
      await switchRole(role, signIn);
      setLive(prev => ({ ...prev, stage }));
      return tour;
    }, false),
    next: () => run(() => advance(tour!, signIn)),
    continueTour: () => run(() => tour ? resume(tour, signIn) : start(signIn)),
    explore: (role?: Role) => run(async () => {
      setLive(undefined);
      if (role) await switchRole(role, signIn);
      return tour;
    }, false),
  };
}
const Context = createContext<ReturnType<typeof useSession> | null>(null);
export const useJury = () => useContext(Context);
export function useGuide() {
  const jury = useJury();
  const { t } = useCopy();
  return { live: jury?.live, t, jury };
}

export function Handoff({ role }: { role: "student" | "staff" | "finish" }) {
  const { live, jury, t } = useGuide();
  if (!jury || !live) return null;
  const staff = role === "staff", finish = role === "finish";
  return <Button disabled={jury.busy} icon="account-switch"
    hint={finish ? t("Check the student’s receipt.", "Öğrencinin fişini kontrol et.") :
      staff ? t("Take this voucher to the dining hall.", "Bu fişi yemekhanede kontrol et.") :
      t("Join the event you just created.", "Az önce açtığın etkinliğe katıl.")}
    title={finish ? t("View as student", "Öğrenci olarak gör") : staff ? t("Switch to staff", "Görevliye geç") : t("Switch to student", "Öğrenciye geç")}
    onPress={() => void jury.change(staff ? "staff" : "student", finish ? "finish" : staff ? "staff" : "join")} />;
}
export function JuryProvider({ children }: React.PropsWithChildren) {
  const session = useSession();
  return <Context.Provider value={JURY ? session : null}>{children}</Context.Provider>;
}
function useCopy() {
  const tr = useLang() === "tr";
  const t = (en: string, turkish: string) => tr ? turkish : en;
  return { tr, t, roles: {
    organizer: t("Organizer", "Organizatör"), student: t("Student", "Öğrenci"), staff: t("Staff", "Görevli"),
  }};
}

export function JuryMenu() {
  const [open, setOpen] = useState(false);
  const jury = useJury()!;
  const { user } = useAuth();
  const { t, roles } = useCopy();
  const keys = Object.keys(emails) as Role[];
  const current = keys.find(key => emails[key] === user?.email) ?? "student";
  const path = usePathname();
  const stage = jury.live?.stage;
  const target = stage && ({
    create: "/events", join: "/scan", reward: "/rewards", voucher: "/vouchers",
    staff: "/verify", used: "/verify", finish: "/vouchers",
  } as const)[stage];
  const step = stage && { create: 1, join: 2, reward: 3, voucher: 3, staff: 4, used: 4, finish: 5 }[stage];
  return <>
    <Tap onPress={() => setOpen(true)} style={{ ...between, backgroundColor: c.dark, paddingHorizontal: 18, paddingVertical: 10 }}>
      <Label weight="heavy" size={14} color="white">{step ? step + "/5" : "Demo"} · {roles[current]}</Label>
      <View style={row}><Label color="white">{t("Tour & roles", "Tur ve roller")}</Label><Icon name="chevron-down" color="white" /></View>
    </Tap>
    {target && path !== target && <Tap onPress={() => router.navigate(target)}
      style={{ ...row, padding: 10, backgroundColor: c.warnBg }}>
      <Icon name="gesture-tap" color={c.warn} />
      <Label weight="heavy" size={14} color={c.warn} style={{ flex: 1 }}>
        {stage === "join" ? t("Tap Scan QR to join the cleanup.", "Katılmak için QR Tara’ya dokun.") :
         stage === "reward" ? t("Tap Rewards to spend your points.", "Puanını kullanmak için Ödüller’e dokun.") :
         stage === "finish" || stage === "voucher" ? t("Open My vouchers", "Fişlerimi aç") : t("Return to this step", "Bu adıma dön")}
      </Label>
    </Tap>}
    {open && <Sheet title={t("Tour & roles", "Tur ve roller")} close={() => setOpen(false)}>
      {stage ? <Button title={t("Exit guide", "Rehberden çık")} onPress={() => { setOpen(false); jury.setLive(undefined); }} /> :
        <Button title={t("Resume tour", "Tura dön")} onPress={() => { setOpen(false); void jury.continueTour(); }} />}
      <Button title={t("Restart hands-on guide", "Uygulamalı rehberi yeniden başlat")} onPress={() => { setOpen(false); void jury.begin(); }} />
      {keys.map(key => <Button key={key} variant="ghost" title={roles[key]} icon={key === current ? "check" : "account-switch"}
        onPress={() => { setOpen(false); void jury.explore(key); }} />)}
      <Button variant="ghost" icon="refresh" title={t("Restart demo", "Demoyu baştan başlat")} onPress={() => { setOpen(false); void jury.restart(); }} />
    </Sheet>}
  </>;
}

export function JuryScreen({ welcome = false }: { welcome?: boolean }) {
  const [standard, setStandard] = useState(false);
  const jury = useJury()!;
  const { t, tr, roles } = useCopy();
  const { height, width } = useWindowDimensions();
  const small = height < 710 || width < 360;
  const tour = welcome ? undefined : jury.tour;
  const stage = tour?.stage ?? "welcome";
  const points = tour?.points ?? 0, cost = tour?.cost ?? 0, balance = tour?.balance ?? 0;
  const steps = {
    welcome: [0, "student", t("Can a campus cleanup pay for lunch?", "Kampüsü temizleyerek öğle yemeği kazanabilir misin?"),
      t("Start an event, earn EcoPoints and validate a meal voucher. Try all three roles on this phone.", "Etkinlik başlat, EcoPoint kazan ve yemek fişini doğrula. Üç rolü de bu telefonda dene."), t("Try as a judge", "Jüri olarak dene")],
    create: [1, "organizer", t("Start a campus cleanup", "Kampüs temizliğini başlat"),
      t("The event is ready. Publish it to give students a QR code for check-in.", "Etkinlik hazır. Katılım QR kodunu oluşturmak için etkinliği yayınla."), t("Start cleanup", "Temizliği başlat")],
    live: [1, "organizer", t("Your event is live", "Etkinliğin başladı"),
      t("Students can now scan this code. Switch roles to join your event.", "Öğrenciler artık bu kodu okutabilir. Etkinliğe katılmak için rol değiştir."), t("Switch to student", "Öğrenciye geç")],
    scan: [2, "student", t("Join the cleanup", "Temizliğe katıl"),
      t("Use the organizer’s QR to earn " + points + " EcoPoints. We’ll simulate the scan on this phone.", "Organizatörün QR koduyla " + points + " EcoPoint kazan. Bu telefonda tarama işlemini simüle edeceğiz."), t("Use demo QR", "Demo QR kullan")],
    earn: [3, "student", t("You earned " + points + " EcoPoints!", points + " EcoPoint kazandın!"),
      t("You have enough for lunch. Exchange " + cost + " EcoPoints for a single-use voucher.", "Yemek için yeterli puanın var. " + cost + " EcoPoint ile tek kullanımlık fiş al."), t("Get meal voucher", "Yemek fişi al")],
    issued: [3, "student", t("Your voucher is ready", "Yemek fişin hazır"),
      t("Your voucher is active. Switch to the dining hall to check this exact code.", "Fişin aktif. Aynı kodu kontrol etmek için yemekhane görevlisine geç."), t("Switch to staff", "Görevliye geç")],
    verify: [4, "staff", t("Check the voucher", "Fişi kontrol et"),
      t("This meal voucher is valid. Confirm when you hand over the meal. It can only be used once.", "Yemek fişi geçerli. Yemeği teslim ederken onayla. Fiş yalnızca bir kez kullanılabilir."), t("Confirm voucher", "Fişi onayla")],
    confirmed: [4, "staff", t("Meal served", "Yemek teslim edildi"),
      t("The voucher is now used. Switch back to see the student’s receipt.", "Fiş kullanıldı. Sonucu görmek için öğrenciye geri dön."), t("View as student", "Öğrenci olarak gör")],
    done: [5, "student", t("Now it’s your turn", "Şimdi sıra sende"),
      t("Start fresh in the app. Follow the highlighted controls to run your own event.", "Uygulamada yeni bir etkinlik başlat. Vurgulanan düğmeleri takip et."), t("Start hands-on guide", "Uygulamalı rehberi başlat")],
  } as const;
  const [step, role, title, body, action] = steps[stage];
  const qr = stage === "issued" ? tour?.code : stage === "live" ? tour?.event?.qr : null;
  const used = stage === "confirmed" || stage === "done";
  const meal = step >= 3;
  const art = meal ? rewardImages.yemek : taskImages.cleanup;
  const size = small ? 78 : used ? 120 : 170;
  const compact = small && step > 0;
  const green = "#d9f99d";
  const center = { textAlign: "center" } as const;
  if (welcome && standard) return <AuthForm back={() => setStandard(false)} onLogin={jury.freeLogin} />;
  return <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
    <View style={{ flex: 1, width: "100%", maxWidth: 500, alignSelf: "center", paddingHorizontal: 20 }}>
      <View style={{ ...between, paddingVertical: 10 }}>
        <View style={{ ...row, gap: 6 }}><Logo size={34} /><Label weight="black" size={21}>EcoCampus</Label></View>
        <Tap onPress={() => setLang(tr ? "en" : "tr")} style={{ ...row, padding: 10, gap: 5 }}>
          <Icon name="earth" size={18} /><Label weight="heavy">{tr ? "EN" : "TR"}</Label>
        </Tap>
      </View>
      {step > 0 && <View style={{ gap: 8, paddingVertical: 6 }}>
        <View style={between}><Label weight="heavy" color={c.primary}>Demo · {roles[role]}</Label><Label weight="heavy">{step} / 5</Label></View>
        <View style={{ ...row, gap: 5 }}>{[1,2,3,4,5].map(n => <View key={n} style={{ flex: 1, height: 5, borderRadius: 4, backgroundColor: step >= n ? c.primary : c.border }} />)}</View>
      </View>}
      <ScrollView key={stage} showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingVertical: 14, gap: small ? 12 : 20 }}>
        <View style={{ backgroundColor: c.dark, padding: compact ? 10 : 16, borderRadius: 28, alignItems: "center", flexDirection: compact ? "row" : "column", gap: 10, overflow: "hidden" }}>
          <View style={{ position: "absolute", top: -110, right: -58, width: 310, height: 310, borderRadius: 155, borderWidth: 46, borderColor: "#ffffff0a" }} />
          {qr ? <VoucherQr code={qr} event={stage === "live"} compact={small} /> : step === 0 ?
            <View style={{ ...row, gap: 0, paddingVertical: 18 }}>
              {[taskImages.cleanup, rewardImages.yemek].map((source, i) =>
                <View key={i} style={{ backgroundColor: i ? "#fff1ce" : green, borderRadius: 24, padding: 6, transform: [{ rotate: i ? "9deg" : "-9deg" }] }}>
                  <Image source={source} resizeMode="contain" style={{ width: Math.min(width * .30, 135), height: Math.min(width * .33, 150) }} />
                </View>)}
              <View style={{ position: "absolute", left: "50%", marginLeft: -22, borderRadius: 24, backgroundColor: c.card, padding: 10 }}><Icon name="arrow-right" size={24} /></View>
            </View> :
            <Image source={art} resizeMode="contain" style={{ height: size, width: size }} />}
          <View style={{ flexShrink: 1, alignItems: "center", gap: 8 }}>
          <View style={{ ...row, gap: 6 }}>
            <Icon name={used ? "check-decagram" : !step ? "timer-outline" : meal ? "ticket-confirmation" : "leaf"} color={green} size={20} />
            <Label color="white" weight="heavy" style={{ flexShrink: 1 }} size={compact ? 14 : 16}>{!step ? t("3 roles · 90 seconds", "3 rol · 90 saniye") : meal ? t("Meal voucher", "Yemek fişi") : t("Campus cleanup", "Kampüs temizliği")}</Label>
          </View>
          {step > 0 && <View style={{ ...row, backgroundColor: green, borderRadius: 18, paddingVertical: 6, paddingHorizontal: 14 }}>
            {step <= 3 && !qr && <Coin size={22} />}
            <Label weight="black" color={c.dark}>{used ? t("Used", "Kullanıldı") : step === 4 || stage === "issued" ? t("Active", "Aktif") : step === 1 ? "+" + points + " EcoPoints" : balance + " EcoPoints"}</Label>
          </View>}
          {tour?.code && <Label color="white" weight="bold">#{tour.code.slice(-6)}</Label>}
          </View>
        </View>
        <Label size={small ? 26 : 32} weight="black" style={{ ...center, letterSpacing: -0.8 }}>{title}</Label>
        {(!small || stage !== "done") && <Label color={c.mutedStrong} size={small ? 15 : 16} style={{ ...center, lineHeight: small ? 20 : 23 }}>{body}</Label>}
        {stage === "done" && <View style={{ padding: 15, gap: 8, backgroundColor: c.card, borderRadius: 16 }}>
          {[[t("Cleanup", "Temizlik"), "+" + points], [t("Meal voucher", "Yemek fişi"), "−" + cost], [t("Balance", "Bakiye"), String(balance)]].map(([name,value]) =>
            <View key={name} style={between}><Label>{name}</Label><Label weight="black">{value} EP</Label></View>)}
        </View>}
      </ScrollView>
      <View style={{ gap: 4, paddingVertical: 10 }}>
        {jury.failed && <Label color={c.danger}>{t("Couldn’t complete this step. Retry or restart.", "Adım tamamlanamadı. Tekrar dene veya baştan başlat.")}</Label>}
        <Button title={action} icon={stage === "scan" ? "qrcode-scan" : "arrow-right"} disabled={jury.busy}
          onPress={welcome || stage === "done" ? jury.begin : jury.next} />
        <Tap disabled={jury.busy} onPress={welcome || jury.failed ? jury.restart : stage === "done" ? () => jury.explore() : jury.begin} style={{ padding: 12 }}>
          <Label style={center} weight="heavy" color={c.primary}>{welcome ? t("See the tutorial first", "Önce tanıtımı izle") : jury.failed ? t("Restart demo", "Demoyu baştan başlat") : stage === "done" ? t("Explore freely", "Uygulamayı keşfet") : t("Skip to hands-on guide", "Uygulamalı rehbere geç")}</Label>
        </Tap>
        {welcome && <View style={{ ...between, gap: 8 }}>
          <View style={{ flex: 1 }}><Button variant="ghost" title={t("Sign in", "Giriş yap")} disabled={jury.busy} onPress={() => setStandard(true)} /></View>
          <View style={{ flex: 1.4 }}><Button variant="ghost" title={t("Room energy", "Oda elektriği")} disabled={jury.busy} onPress={() => jury.explore("student")} /></View>
        </View>}
        {welcome && <Label color={c.mutedStrong} size={13} style={center}>{t("Sample data · No account needed", "Örnek veriler · Hesap gerekmez")}</Label>}
      </View>
    </View>
  </SafeAreaView>;
}
