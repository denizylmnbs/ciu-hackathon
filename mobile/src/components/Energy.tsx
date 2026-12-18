import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { View } from "react-native";
import { api } from "../api/endpoints";
import { JURY } from "../config";
import { useLang, locale } from "../i18n";
import { colors as c } from "../theme";
import { Coin } from "./Art";
import { Action, Button, Empty, Failure, Heading, Icon, Label, Loading, Page, between, panel, row } from "./ui";

export function Energy({ back }: { back: () => void }) {
  const en = useLang() === "en";
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["energy"], queryFn: api.energy });
  const close = useMutation({ mutationFn: api.closeDemoMonth, onSuccess: () => client.invalidateQueries() });
  const r = query.data?.room;
  const month = r && new Date(r.month + "T12:00:00").toLocaleDateString(locale(), {month:"long", year:"numeric"});
  const under = r && r.used < r.threshold;
  const pending = JURY && under && !r.awarded;
  return <Page narrow>
    <Heading title="Oda elektriği"><Action title={en ? "Back" : "Geri"} onPress={back} /></Heading>
    {query.isPending ? <Loading /> : query.error ? <Failure error={query.error} /> : !r ?
      <Empty text={en ? "No monthly meter reading yet. Check your room assignment with housing." : "Aylık sayaç kaydı yok. Oda kaydını yurt yönetiminden kontrol edebilirsin."} /> :
      <>
        <View style={{...panel, borderWidth:0, backgroundColor:c.dark, padding:21, gap:12}}>
          <View style={between}>
            <Label color="white" weight="heavy" style={{flex:1}}>{en && r.dorm === "Kuzey Yurdu" ? "North Hall" : r.dorm} · {en ? "Room" : "Oda"} {r.number}</Label>
            <Icon name="lightning-bolt" color="#ffda80" size={30} />
          </View>
          <Label color={c.pale}>{month}</Label>
          <View style={{...row, alignItems:"baseline"}}>
            <Label size={48} weight="black" color="white">{r.used} kWh</Label>
          </View>
          <View style={{height:14, backgroundColor:"#46846d", borderRadius:8}}>
            <View style={{height:14, borderRadius:8, width:`${Math.min(100,r.used/r.threshold*100)}%`, backgroundColor:under ? "#a6ed94" : "#ffda80"}}/>
          </View>
          <View style={between}>
            <Label color="white" weight="heavy">{en ? "Monthly limit" : "Aylık sınır"}</Label>
            <Label color="white" weight="black">{r.threshold} kWh</Label>
          </View>
        </View>
        <View style={{...panel,gap:10}}>
          <View style={row}><Icon name="counter"/><Label weight="black" size={17}>{en ? "Meter readings" : "Sayaç değerleri"}</Label></View>
          <View style={between}><Label color={c.mutedStrong}>{en ? "Start → End" : "İlk → Son"}</Label><Label weight="heavy">{r.start} → {r.end} kWh</Label></View>
        </View>
        <View style={{...panel, gap:9, backgroundColor:under ? c.pale : c.warnBg}}>
          <View style={row}><Coin size={36}/><Label weight="black" size={22} color={c.dark}>{r.awarded ? "+" : ""}{r.points} EcoPoint{en ? "s each" : " / kişi"}</Label></View>
          <Label weight="bold">{r.awarded ?
            (en ? `All ${r.residents} residents earned the bonus. Your points are in your wallet.` : `Odadaki ${r.residents} öğrencinin her biri ödül kazandı. Puanın hesabına eklendi.`) :
            pending ? (en ? `Your room stayed below ${r.threshold} kWh. All ${r.residents} residents qualify.` : `Odanız ${r.threshold} kWh altında kaldı. ${r.residents} öğrenci de ödüle hak kazandı.`) :
            (en ? `No bonus this month. Stay below ${r.threshold} kWh to earn points.` : `Bu ay ödül yok. Puan için ${r.threshold} kWh altında kalın.`)}</Label>
        </View>
        {close.error && <Failure error={close.error} />}
        {pending && <Button title={en ? "Close month (demo)" : "Ayı kapat (demo)"} onPress={() => close.mutate()} disabled={close.isPending} />}
      </>}
  </Page>;
}
