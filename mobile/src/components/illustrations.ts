import type { ImageSourcePropType } from "react-native";

// Metro görselleri paketleyebilsin diye dosya yolları sabit olmalı.
export const taskImages: Partial<Record<string, ImageSourcePropType>> = {
  recycle: require("../../assets/illustrations/task-recycle.png"),
  can: require("../../assets/illustrations/task-recycle.png"),
  "last-seat": require("../../assets/illustrations/task-seat.png"),
  cleanup: require("../../assets/illustrations/task-cleanup.png"),
  tree: require("../../assets/illustrations/task-tree.png"),
  battery: require("../../assets/illustrations/task-battery.png"),
  caps: require("../../assets/illustrations/task-caps.png"),
  "small-room": require("../../assets/illustrations/task-room.png"),
  swap: require("../../assets/illustrations/task-swap.png"),
  loan: require("../../assets/illustrations/task-swap.png"),
  repair: require("../../assets/illustrations/task-water.png"),
};

export const rewardImages: Partial<Record<string, ImageSourcePropType>> = {
  yemek: require("../../assets/illustrations/reward-meal.png"),
  camasirhane: require("../../assets/illustrations/reward-laundry.png"),
  kafe: require("../../assets/illustrations/reward-coffee.png"),
};

// Tur 3 görselleri (design/tur3/assets/gorseller). Madalya rank değerine göre seçilir, satır sırasına göre değil.
export const logoImage: ImageSourcePropType = require("../../assets/illustrations/logo.png");
export const trophyImage: ImageSourcePropType = require("../../assets/illustrations/trophy.png");
export const voucherImage: ImageSourcePropType = require("../../assets/illustrations/voucher.png");
export const medalImages: ImageSourcePropType[] = [
  require("../../assets/illustrations/medal-1.png"),
  require("../../assets/illustrations/medal-2.png"),
  require("../../assets/illustrations/medal-3.png"),
];
// Bronz tohum, gümüş filiz, altın bitki, platin defne, elmas.
export const levelImages: Record<string, ImageSourcePropType> = {
  Bronze: require("../../assets/illustrations/badge-bronze.png"),
  Silver: require("../../assets/illustrations/badge-silver.png"),
  Gold: require("../../assets/illustrations/badge-gold.png"),
  Platinum: require("../../assets/illustrations/badge-platinum.png"),
  Diamond: require("../../assets/illustrations/badge-diamond.png"),
};

export const jackpotImage: ImageSourcePropType = require("../../assets/illustrations/jackpot-gift.png");
