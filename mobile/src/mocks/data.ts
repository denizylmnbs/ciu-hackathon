import type { Activity, HistoryItem, Reward, User } from "../api/types";

export const mockUser: User = { id: "u1", email: "demo@campus.edu", name: "Demo Öğrenci" };

export const mockHistory: HistoryItem[] = [
  { id: "h1", delta: 120, reason: "Başlangıç bakiyesi (demo)", createdAt: "2026-12-18T08:00:00.000Z" },
];

export const demoQrs = {
  "ECO-RECYCLE-001": { code: "recycle", title: "Plastik şişe teslimi", points: 20 },
  "ECO-CLEANUP-001": { code: "cleanup", title: "Saatlik çöp toplama", points: 30 },
  "ECO-CAN-001": { code: "can", title: "İçecek kutusu teslimi", points: 15 },
  "ECO-CAPS-001": { code: "caps", title: "Şişe kapağı teslimi", points: 10 },
  "ECO-BATTERY-001": { code: "battery", title: "Kullanılmış pil teslimi", points: 25 },
  "ECO-TREE-001": { code: "tree", title: "Ağaç dikme etkinliği", points: 50 },
} satisfies Record<string, Activity>;

export const demoTasks = [
  {
    code: "last-seat",
    title: "Last Seat Hero",
    points: 10,
    prompt: "Aktif odadaki son boş masanın oda ve masa numarasını yaz.",
  },
  {
    code: "small-room",
    title: "Gruba uygun çalışma odası",
    points: 10,
    prompt: "Grup büyüklüğünü ve seçilen odayı yaz.",
  },
  {
    code: "swap",
    title: "Eşya ödünç veya takas",
    points: 15,
    prompt: "Ödünç verilen veya takas edilen eşyayı kısaca belirt.",
  },
  {
    code: "repair",
    title: "Yurt arıza bildirimi",
    points: 15,
    prompt: "Arızanın türünü ve ortak alan konumunu belirt.",
  },
];

export const mockRewards: Reward[] = [
  { id: "r1", title: "Yemek fişi", type: "yemek", cost: 100, stock: 10 },
  { id: "r2", title: "Çamaşırhane fişi", type: "camasirhane", cost: 60, stock: 10 },
];

export const mockLeaderboard = [
  ["p-a", "Ayşe K."],
  ["p-b", "Hasan B."],
  ["p-c", "Ekin C."],
  ["p-d", "Can D."],
  ["p-e", "Defne E."],
  ["p-f", "Ada F."],
  ["p-g", "Pelin G."],
  ["p-h", "Deniz H."],
  ["p-i", "Su I."],
  ["p-j", "Bora J."],
  ["p-k", "Burcu K."],
  ["p-l", "Efe L."],
  ["p-m", "Umut M."],
  ["p-n", "Ece Y."],
  ["p-o", "Ece Y."],
].map(([publicId, name], i) => ({
  publicId,
  name,
  points: Math.max(20, 540 - i * 40),
  faculty: i < 9 || i >= 13,
}));
