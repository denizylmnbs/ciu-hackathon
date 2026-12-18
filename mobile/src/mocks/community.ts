type Wallet = {
  balance: () => number;
  debit: (amount: number, reason: string) => void;
};

const drawCost = 20;

export function createDemoCommunity(wallet: Wallet) {
  let entered = false;

  function spend(amount: number, reason: string) {
    if (amount > wallet.balance()) throw new Error("Yetersiz EcoPoint.");
    wallet.debit(amount, reason);
  }

  return {
    snapshot() {
      return {
        balance: wallet.balance(),
        lottery: { title: "Yeniden kullanılabilir matara çekilişi", cost: drawCost, entered },
      };
    },

    enterLottery() {
      if (entered) throw new Error("Bu demo çekilişine zaten katıldın.");
      spend(drawCost, "Eco Lottery katılımı");
      entered = true;
    },
  };
}
