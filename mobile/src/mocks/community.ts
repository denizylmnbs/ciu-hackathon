type Wallet = {
  balance: () => number;
  debit: (amount: number, reason: string) => void;
};

const drawCost = 20;

export function createGoals() {
  return [
    {
      id: "90000000-0000-4000-8000-000000000001",
      title: "Kampüse ağaç dikimi",
      target: 1000,
      collected: 720,
    },
    {
      id: "90000000-0000-4000-8000-000000000002",
      title: "Yeni geri dönüşüm kutuları",
      target: 600,
      collected: 380,
    },
  ];
}
export function createDemoCommunity(wallet: Wallet, goals: ReturnType<typeof createGoals>) {
  let entered = false;

  function spend(amount: number, reason: string) {
    if (amount > wallet.balance()) throw new Error("Yetersiz EcoPoint.");
    wallet.debit(amount, reason);
  }

  return {
    snapshot() {
      return {
        balance: wallet.balance(),
        goals: goals.map((goal) => ({ ...goal })),
        lottery: { title: "Yeniden kullanılabilir matara çekilişi", cost: drawCost, entered },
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
