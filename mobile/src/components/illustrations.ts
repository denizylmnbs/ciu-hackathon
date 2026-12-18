import type { ImageSourcePropType } from "react-native";

// Metro görselleri paketleyebilsin diye dosya yolları sabit olmalı.
export const taskImages: Partial<Record<string, ImageSourcePropType>> = {
  recycle: require("../../assets/illustrations/task-recycle.png"),
  seat: require("../../assets/illustrations/task-seat.png"),
  cleanup: require("../../assets/illustrations/task-cleanup.png"),
  tree: require("../../assets/illustrations/task-tree.png"),
  battery: require("../../assets/illustrations/task-battery.png"),
  cap: require("../../assets/illustrations/task-caps.png"),
  room: require("../../assets/illustrations/task-room.png"),
  swap: require("../../assets/illustrations/task-swap.png"),
  report: require("../../assets/illustrations/task-water.png"),
};

export const rewardImages: Partial<Record<string, ImageSourcePropType>> = {
  yemek: require("../../assets/illustrations/reward-meal.png"),
  camasirhane: require("../../assets/illustrations/reward-laundry.png"),
};

export const goldImage: ImageSourcePropType = require("../../assets/illustrations/level-gold.png");
export const jackpotImage: ImageSourcePropType = require("../../assets/illustrations/jackpot-gift.png");
