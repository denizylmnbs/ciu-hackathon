// Sadece demo için bellek içi sunucu. Gerçek modda puanları backend belirler.
import type { Activity, HistoryItem, Reward, User, Voucher } from "../api/types";

export const demoUser: User = { id: "demo", email: "deniz@campus.edu", name: "Deniz Yılmaz" };
type Detail = { category: string; place: string; description: string; icon: string; tint: string };
const catalog: (Activity & Detail)[] = [
  {
    code: "recycle",
    title: "Şişe ve kutu geri dönüşümü",
    points: 30,
    category: "Geri dönüşüm",
    place: "Öğrenci Merkezi",
    icon: "recycle",
    tint: "green",
    description:
      "Boş plastik şişeleri ve içecek kutularını toplama noktasına teslim et. Görevlinin verdiği QR kodunu okut.",
  },
  {
    code: "seat",
    title: "Last Seat Hero",
    points: 50,
    category: "Enerji",
    place: "Merkez Kütüphane",
    icon: "seat-outline",
    tint: "blue",
    description:
      "Yeni bir salon açmak yerine kullanımda olan salondaki son boş masayı seç. Yerleşince kütüphane görevlisine doğrulat.",
  },
  {
    code: "cleanup",
    title: "Kampüs temizliği",
    points: 80,
    category: "Etkinlik",
    place: "Kampüs Meydanı",
    icon: "trash-can-outline",
    tint: "orange",
    description:
      "Saat başı meydanda başlayan temizlik ekibine katıl. Bir saatlik çalışmanın sonunda organizatörün QR kodunu okut.",
  },
  {
    code: "tree",
    title: "Fidan dikimi",
    points: 100,
    category: "Etkinlik",
    place: "Botanik Bahçesi",
    icon: "pine-tree",
    tint: "green",
    description: "Dikim etkinliğine katıl, bir fidan dik ve etkinlik sorumlusuna doğrulat.",
  },
  {
    code: "battery",
    title: "Atık pil teslimi",
    points: 40,
    category: "Geri dönüşüm",
    place: "Mühendislik Fakültesi",
    icon: "battery-charging-outline",
    tint: "purple",
    description: "Kullanılmış pilleri yetkili toplama noktasına teslim et. Görevlinin QR kodunu okut.",
  },
  {
    code: "cap",
    title: "Kapak toplama",
    points: 20,
    category: "Geri dönüşüm",
    place: "Öğrenci Merkezi",
    icon: "bottle-soda-outline",
    tint: "blue",
    description: "Plastik şişe kapaklarını ayrı topla ve kapak toplama standında teslimini doğrulat.",
  },
  {
    code: "room",
    title: "Grubuna uygun oda seç",
    points: 25,
    category: "Enerji",
    place: "Merkez Kütüphane",
    icon: "account-group-outline",
    tint: "purple",
    description: "Küçük grubun için kişi sayısına uygun bir çalışma odası seç ve görevliye doğrulat.",
  },
  {
    code: "swap",
    title: "Eşya takası ve ödünç verme",
    points: 35,
    category: "Paylaşım",
    place: "Takas Standı",
    icon: "swap-horizontal",
    tint: "orange",
    description: "Eşyanı takas et veya ödünç ver. Teslimi karşı tarafla birlikte stantta onaylat.",
  },
  {
    code: "report",
    title: "Su kaçağı bildirimi",
    points: 45,
    category: "Bakım",
    place: "Yurt Yönetimi",
    icon: "water-outline",
    tint: "blue",
    description:
      "Sızdıran musluk veya rezervuarın yerini yönetime bildir. Yeni bir arıza olduğu doğrulandığında görevlinin QR kodunu okut.",
  },
];
const rewards: Reward[] = [
  { id: "meal", title: "Yemek fişi", type: "yemek", cost: 100, stock: 10 },
  { id: "wash", title: "Çamaşırhane fişi", type: "camasirhane", cost: 60, stock: 8 },
];
const levels = [
  ["Bronze", 0],
  ["Silver", 500],
  ["Gold", 1000],
  ["Platinum", 2000],
  ["Diamond", 4000],
] as const;
const day = (date = new Date()) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
function initial(user: User) {
  const demo = user.id === demoUser.id;
  const history: HistoryItem[] = demo
    ? [40, 80, 50, 30, 100, 30].map((delta, i) => {
        const date = new Date();
        date.setDate(date.getDate() - i - 1);
        return {
          id: String(i),
          delta,
          reason: catalog[[4, 2, 1, 0, 3, 0][i]].title,
          createdAt: date.toISOString(),
        };
      })
    : [];
  return {
    user,
    history,
    balance: demo ? 1240 : 0,
    earned: demo ? 1640 : 0,
    rewards: rewards.map((r) => ({ ...r })),
    vouchers: [] as Voucher[],
    scans: new Map<string, number>(),
  };
}
let state = initial(demoUser);
const sessions = new Map([[demoUser.email, state]]);
export function login(email: string, name?: string) {
  const key = email.toLowerCase();
  const saved = sessions.get(key);
  if (name && saved) throw new Error("Bu e-posta zaten kayıtlı.");
  if (!saved && !name) throw new Error("Demo oturumu bulunamadı. Kayıt ol veya demo hesabını kullan.");
  state = saved ?? initial({ id: key, name: name!, email });
  sessions.set(key, state);
  return { user: state.user, token: "mock-token" };
}
export const me = () => ({ user: state.user, balance: state.balance });
export const history = () => state.history.slice(0, 20);
export const listRewards = () => state.rewards;
export const vouchers = () => state.vouchers;
export const activities = (): Activity[] =>
  catalog.map(({ code, title, points }) => ({ code, title, points }));

function series() {
  const days = new Set(state.history.filter((h) => h.delta > 0).map((h) => day(new Date(h.createdAt))));
  const today = days.has(day());
  let count = 0;
  while (days.has(day() - (today ? 0 : 1) - count)) count++;
  return { today, count };
}
function rankings(dorms: boolean) {
  const start = day() - ((new Date().getDay() + 6) % 7);
  const weekly = state.history.reduce(
    (sum, h) => (h.delta > 0 && day(new Date(h.createdAt)) >= start ? sum + h.delta : sum),
    0,
  );
  const rows = dorms
    ? [
        { name: "Lal Yurdu", points: 186 },
        { name: "Çınar Yurdu", points: Math.round((8150 + weekly) / 50), mine: true },
        { name: "Akdeniz Yurdu", points: 142 },
        { name: "Atlas Yurdu", points: 128 },
      ]
    : [
        { name: "Selin Kaya", points: 2310 },
        { name: "Can Aras", points: 1790 },
        { name: state.user.name, points: state.earned, mine: true },
        { name: "Elif Akın", points: 1200 },
      ];
  return rows.sort((a, b) => b.points - a.points).map((r, i) => ({ ...r, rank: i + 1 }));
}
export const leaderboard = () => rankings(false);

// Her gün tüm demo hesapları için aynı görev seçilir.
function jackpot() {
  const eligible = catalog.filter((a) => a.category === "Geri dönüşüm");
  return eligible[Math.floor(Math.abs(Math.sin(day() * 931)) * eligible.length) % eligible.length];
}
export function campus() {
  const index = levels.filter(([, threshold]) => state.earned >= threshold).length - 1;
  const [level, floor] = levels[index];
  const next = levels[index + 1];
  const details: Record<string, Detail & { done: boolean; award: number }> = {};
  for (const { code, title, points, ...info } of catalog) {
    details[code] = {
      ...info,
      done: state.scans.get(code) === day(),
      award: code === jackpot().code ? points * 3 : points,
    };
  }
  return {
    details,
    jackpot: jackpot().code,
    series: series(),
    dorms: rankings(true),
    level,
    earned: state.earned,
    next: next?.[0],
    remaining: next ? next[1] - state.earned : 0,
    progress: next ? (state.earned - floor) / (next[1] - floor) : 1,
  };
}
function record(delta: number, reason: string) {
  state.balance += delta;
  if (delta > 0) state.earned += delta;
  state.history.unshift({
    id: "h" + state.history.length,
    delta,
    reason,
    createdAt: new Date().toISOString(),
  });
}
export function scan(qr: string) {
  const activity = activities().find((a) => qr === "eco:" + a.code);
  if (!activity) throw new Error("Bu QR kodu geçersiz. Görev kodunu kontrol et.");
  const { done, award } = campus().details[activity.code];
  if (done) throw new Error("Bugün bu görevden puan kazandın. Yarın tekrar deneyebilirsin.");
  const first = !series().today;
  state.scans.set(activity.code, day());
  record(award, activity.title);
  const bonus = first && series().count % 7 === 0 ? 50 : 0;
  if (bonus) record(bonus, "7 günlük seri bonusu");
  return { activity, awarded: award + bonus, newBalance: state.balance };
}
export function redeem(id: string) {
  const reward = state.rewards.find((r) => r.id === id);
  if (!reward || reward.stock <= 0) throw new Error("Stok tükendi.");
  if (state.balance < reward.cost) throw new Error("EcoPoints bakiyen yetersiz.");
  record(-reward.cost, reward.title);
  state.rewards = state.rewards.map((r) => (r.id === id ? { ...r, stock: r.stock - 1 } : r));
  const voucher = { id: "v" + state.vouchers.length, code: "ECO-" + Date.now().toString(36).toUpperCase() };
  state.vouchers = [{ ...voucher, reward, status: "active" }, ...state.vouchers];
  return { voucher, newBalance: state.balance };
}
export function useVoucher(id: string) {
  if (!state.vouchers.some((v) => v.id === id && v.status === "active"))
    throw new Error("Fiş kullanılamıyor.");
  state.vouchers = state.vouchers.map((v) => (v.id === id ? { ...v, status: "used" } : v));
  return { status: "used" as const };
}
