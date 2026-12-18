import type { Activity, Reward } from "../api/types";
import { rewardImages, taskImages, voucherImage } from "./illustrations";
import { Tile } from "./ui";

export function RewardTile({ type }: Pick<Reward, "type">) {
  return (
    <Tile
      name="ticket-outline"
      tint={type === "yemek" ? "orange" : "blue"}
      image={rewardImages[type] ?? voucherImage}
    />
  );
}

export function ActivityTile({ code, verification }: Pick<Activity, "code" | "verification">) {
  const report = verification === "report";
  return (
    <Tile
      name={report ? "water-outline" : "sprout"}
      tint={report ? "blue" : "green"}
      image={taskImages[code]}
    />
  );
}

export function DemoTaskTile({ code }: Pick<Activity, "code">) {
  return <Tile name="clipboard-check-outline" tint="blue" image={taskImages[code]} />;
}
