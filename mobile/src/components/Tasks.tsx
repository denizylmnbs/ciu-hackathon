import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { api } from "../api/endpoints";
import type { Activity } from "../api/types";
import { colors as c } from "../theme";
import { Button, Empty, Icon, Label, panel, row, Sheet, Tap, Tile } from "./ui";
import { Coin } from "./Art";
import { taskImages } from "./illustrations";

export type Campus = Awaited<ReturnType<typeof api.campus>>;
export function useTasks() {
  const activities = useQuery({ queryKey: ["activities"], queryFn: api.activities });
  const campus = useQuery({ queryKey: ["campus"], queryFn: api.campus, refetchInterval: 60000 });
  return {
    tasks: activities.data ?? [],
    campus: campus.data ?? null,
    loading: activities.isPending || campus.isPending,
    error: activities.error || campus.error,
  };
}

export function TaskSheet({ task, campus, close }: { task: Activity; campus: Campus; close: () => void }) {
  const info = campus?.details[task.code];
  return (
    <Sheet title={task.title} close={close}>
      <View style={row}>
        <Tile name={info?.icon ?? "sprout"} tint={info?.tint} image={taskImages[task.code]} />
        <View style={{ flex: 1 }}>
          <Label weight="heavy" color={c.primary}>
            +{info?.award ?? task.points} EcoPoints {campus?.jackpot === task.code ? " · 3× Jackpot" : ""}
          </Label>
          {info && <Label color={c.muted}>{info.place}</Label>}
        </View>
      </View>
      <Label style={{ lineHeight: 23 }}>
        {info?.description ?? "Görevi tamamladıktan sonra etkinliğin QR kodunu okut."}
      </Label>
      {info && (
        <Label size={13} color={c.muted}>
          Bu görevden günde bir kez puan kazanabilirsin.
        </Label>
      )}
      <Button
        icon="qrcode-scan"
        title={info?.done ? "Bugün tamamlandı" : "QR kodunu tara"}
        disabled={info?.done}
        onPress={() => {
          close();
          router.navigate({ pathname: "/scan", params: { task: task.code } });
        }}
      />
    </Sheet>
  );
}

export function TaskList({ tasks, campus }: { tasks: Activity[]; campus: Campus }) {
  const [selected, select] = useState<Activity>();
  if (!tasks.length) return <Empty text="Şu an uygun görev yok." />;
  return (
    <View style={{ ...panel, paddingVertical: 1 }}>
      {tasks.map((task, i) => {
        const info = campus?.details[task.code];
        return (
          <Tap
            key={task.code}
            onPress={() => select(task)}
            style={{ ...row, gap: 12, paddingVertical: 15, borderTopWidth: i ? 1 : 0, borderColor: c.border }}
          >
            <Tile name={info?.icon ?? "sprout"} tint={info?.tint} image={taskImages[task.code]} />
            <View style={{ flex: 1, gap: 4 }}>
              <Label weight="heavy" size={16}>
                {task.title}
              </Label>
              <View style={{ ...row, gap: 4 }}>
                <Icon name={info ? "map-marker-outline" : "qrcode-scan"} size={15} color={c.muted} />
                <Label color={c.muted} size={13} style={{ flexShrink: 1 }}>
                  {info?.place ?? "QR ile doğrula"}
                </Label>
              </View>
            </View>
            {info?.done ? (
              <Icon name="check-circle" size={24} />
            ) : (
              <View style={{ ...row, gap: 5 }}>
                <Coin size={19} />
                <Label weight="heavy" color={c.primary}>
                  +{info?.award ?? task.points}
                </Label>
              </View>
            )}
            <Icon name="chevron-right" color="#8ba097" size={19} />
          </Tap>
        );
      })}
      {selected && <TaskSheet task={selected} campus={campus} close={() => select(undefined)} />}
    </View>
  );
}
