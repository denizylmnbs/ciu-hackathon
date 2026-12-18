type Wallet = {
  balance: () => number;
  debit: (amount: number, reason: string) => void;
};

const dorms = [
  { id: "north", name: "Kuzey Yurdu", residents: 10, points: 460 },
  { id: "south", name: "Güney Yurdu", residents: 12, points: 600 },
  { id: "center", name: "Merkez Yurdu", residents: 16, points: 704 },
];

const ownDorm = "north";
const drawCost = 20;

export function createDemoCommunity(wallet: Wallet) {
  const goals = [
    { id: "trees", title: "Kampüse ağaç dikimi", target: 1000, collected: 720 },
    { id: "bins", title: "Yeni geri dönüşüm kutuları", target: 600, collected: 380 },
  ];

  let entered = false;

  function spend(amount: number, reason: string) {
    if (amount > wallet.balance()) throw new Error("Yetersiz EcoPoint.");
    wallet.debit(amount, reason);
  }

  return {
    snapshot(verifiedPoints: number) {
      const standings = dorms
        .map(({ id, name, residents, points }) => ({
          id,
          name,
          residents,
          pointsPerResident: (points + (id === ownDorm ? verifiedPoints : 0)) / residents,
        }))
        .sort((left, right) => right.pointsPerResident - left.pointsPerResident);

      return {
        balance: wallet.balance(),
        goals: goals.map((goal) => ({ ...goal })),
        lottery: { title: "Yeniden kullanılabilir matara çekilişi", cost: drawCost, entered },
        standings,
        ownDorm,
      };
    },

    contribute(goalId: string, amount: number) {
      const goal = goals.find(({ id }) => id === goalId);
      if (!goal) throw new Error("Sponsor hedefi bulunamadı.");
      if (!Number.isSafeInteger(amount) || amount < 1) throw new Error("Pozitif bir tam sayı gir.");
      if (goal.collected + amount > goal.target) throw new Error("Katkı, hedef için kalan puanı aşamaz.");
      spend(amount, `Eco Sponsor · ${goal.title}`);
      goal.collected += amount;
    },

    enterLottery() {
      if (entered) throw new Error("Bu demo çekilişine zaten katıldın.");
      spend(drawCost, "Eco Lottery katılımı");
      entered = true;
    },
  };
}
