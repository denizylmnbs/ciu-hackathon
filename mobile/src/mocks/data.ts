import type { Activity, HistoryItem, Reward, User } from "../api/types";

export const mockUser: User = {
  id: "40000000-0000-4000-8000-000000000001",
  email: "demo@campus.edu",
  name: "Demo Öğrenci",
};

export const mockHistory = (time: number): HistoryItem[] => [
  {
    id: "70000000-0000-4000-8000-000000000001",
    delta: 120,
    reason: "Başlangıç bakiyesi (demo)",
    createdAt: new Date(time).toISOString(),
  },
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
  { id: "90000000-0000-4000-8000-000000000003", title: "Yemek fişi", type: "yemek", cost: 100, stock: 10 },
  {
    id: "90000000-0000-4000-8000-000000000004",
    title: "Çamaşırhane fişi",
    type: "camasirhane",
    cost: 60,
    stock: 10,
  },
];

export const mockLeaderboard = [
  ["30000000-0000-4000-8000-000000000001", "Ayşe K."],
  ["30000000-0000-4000-8000-000000000002", "Hasan B."],
  ["30000000-0000-4000-8000-000000000003", "Ekin C."],
  ["30000000-0000-4000-8000-000000000004", "Can D."],
  ["30000000-0000-4000-8000-000000000005", "Defne E."],
  ["30000000-0000-4000-8000-000000000006", "Ada F."],
  ["30000000-0000-4000-8000-000000000007", "Pelin G."],
  ["30000000-0000-4000-8000-000000000008", "Deniz H."],
  ["30000000-0000-4000-8000-000000000009", "Su I."],
  ["30000000-0000-4000-8000-000000000010", "Bora J."],
  ["30000000-0000-4000-8000-000000000011", "Burcu K."],
  ["30000000-0000-4000-8000-000000000012", "Efe L."],
  ["30000000-0000-4000-8000-000000000013", "Umut M."],
  ["30000000-0000-4000-8000-000000000014", "Ece Y."],
  ["30000000-0000-4000-8000-000000000015", "Ece Y."],
].map(([publicId, name], i) => ({
  publicId,
  name,
  points: Math.max(20, 540 - i * 40),
  faculty: i < 9 || i >= 13,
}));
