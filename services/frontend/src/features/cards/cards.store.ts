import { create } from 'zustand';
import { CardsState, CardDTO, CardControlKey, CardType } from './cards.types';

const INITIAL_CARDS: CardDTO[] = [
  {
    id: 'CARD-ALICE-01',
    accountId: 'ACC-ALICE-001',
    cardholderName: 'ALICE DUPONT',
    type: 'ULTRA_PLATINUM',
    network: 'VISA',
    surfaceVariant: 'gold-dark',
    tierLabel: 'Visa Platinum',
    maskedPan: '••••  ••••  ••••  3456',
    fullPan: '4821  7534  9102  3456',
    lastFour: '3456',
    expiryMonth: 12,
    expiryYear: 28,
    cvv: '842',
    isFrozen: false,
    isVirtual: false,
    contactlessEnabled: true,
    onlinePaymentsEnabled: true,
    atmWithdrawalsEnabled: true,
    internationalEnabled: false,
    monthlySpendLimitMinor: 500000, // 5 000,00 $
    monthlyWithdrawalLimitMinor: 200000,
    currentMonthSpentMinor: 285000, // 2 850,00 $
    currentMonthWithdrawnMinor: 65000,
  },
  {
    id: 'CARD-ALICE-MC-02',
    accountId: 'ACC-ALICE-001',
    cardholderName: 'ALICE DUPONT',
    type: 'CLASSIC_EMERALD',
    network: 'MASTERCARD',
    surfaceVariant: 'platinum-silver',
    tierLabel: 'Mastercard World',
    maskedPan: '••••  ••••  ••••  9104',
    fullPan: '5412  8801  4419  9104',
    lastFour: '9104',
    expiryMonth: 10,
    expiryYear: 27,
    cvv: '319',
    isFrozen: false,
    isVirtual: false,
    contactlessEnabled: true,
    onlinePaymentsEnabled: true,
    atmWithdrawalsEnabled: true,
    internationalEnabled: true,
    monthlySpendLimitMinor: 350000,
    monthlyWithdrawalLimitMinor: 150000,
    currentMonthSpentMinor: 142000,
    currentMonthWithdrawnMinor: 32000,
  },
  {
    id: 'CARD-ALICE-AMEX-03',
    accountId: 'ACC-ALICE-001',
    cardholderName: 'ALICE DUPONT',
    type: 'VIRTUAL_GLASS',
    network: 'AMEX',
    surfaceVariant: 'obsidian-gold',
    tierLabel: 'Amex Private Reserve',
    maskedPan: '••••  ••••••  7289',
    fullPan: '3782  822463  17289',
    lastFour: '7289',
    expiryMonth: 9,
    expiryYear: 29,
    cvv: '614',
    isFrozen: false,
    isVirtual: true,
    contactlessEnabled: false,
    onlinePaymentsEnabled: true,
    atmWithdrawalsEnabled: false,
    internationalEnabled: true,
    monthlySpendLimitMinor: 1000000,
    monthlyWithdrawalLimitMinor: 0,
    currentMonthSpentMinor: 418000,
    currentMonthWithdrawnMinor: 0,
  },
  {
    id: 'CARD-ALICE-GOLD-04',
    accountId: 'ACC-ALICE-001',
    cardholderName: 'ALICE DUPONT',
    type: 'ULTRA_PLATINUM',
    network: 'VISA',
    surfaceVariant: 'champagne-gold',
    tierLabel: 'Visa Infinite Or',
    maskedPan: '••••  ••••  ••••  4821',
    fullPan: '4532  8912  6743  4821',
    lastFour: '4821',
    expiryMonth: 6,
    expiryYear: 29,
    cvv: '715',
    isFrozen: false,
    isVirtual: false,
    contactlessEnabled: true,
    onlinePaymentsEnabled: true,
    atmWithdrawalsEnabled: true,
    internationalEnabled: true,
    monthlySpendLimitMinor: 1500000,
    monthlyWithdrawalLimitMinor: 300000,
    currentMonthSpentMinor: 520000,
    currentMonthWithdrawnMinor: 80000,
  },
];

export const useCardsStore = create<CardsState>((set, get) => ({
  cards: INITIAL_CARDS,
  revealedCardId: null,
  revealTimeRemaining: 0,

  toggleFreeze: (cardId: string) => {
    set((state) => ({
      cards: state.cards.map((c) =>
        c.id === cardId ? { ...c, isFrozen: !c.isFrozen } : c
      ),
    }));
  },

  toggleControl: (cardId: string, control: CardControlKey) => {
    set((state) => ({
      cards: state.cards.map((c) => {
        if (c.id !== cardId) return c;
        const current = c[control] ?? false;
        return { ...c, [control]: !current };
      }),
    }));
  },

  updateLimits: (
    cardId: string,
    monthlySpendLimitMinor: number,
    monthlyWithdrawalLimitMinor: number
  ) => {
    set((state) => ({
      cards: state.cards.map((c) =>
        c.id === cardId
          ? { ...c, monthlySpendLimitMinor, monthlyWithdrawalLimitMinor }
          : c
      ),
    }));
  },

  requestNewCard: (cardholderName: string, type: CardType) => {
    const suffix = Math.floor(1000 + Math.random() * 9000).toString();
    const newCard: CardDTO = {
      id: `CARD-NEW-${suffix}`,
      accountId: 'ACC-ALICE-001',
      cardholderName: cardholderName.toUpperCase(),
      type,
      network: type === 'VIRTUAL_GLASS' ? 'MASTERCARD' : 'VISA',
      surfaceVariant: type === 'VIRTUAL_GLASS' ? 'platinum-silver' : 'champagne-gold',
      tierLabel: type === 'VIRTUAL_GLASS' ? 'Virtual Shield' : 'Visa Platinum',
      maskedPan: `••••  ••••  ••••  ${suffix}`,
      fullPan: `4587  1200  9042  ${suffix}`,
      lastFour: suffix,
      expiryMonth: 12,
      expiryYear: 29,
      cvv: Math.floor(100 + Math.random() * 900).toString(),
      isFrozen: false,
      isVirtual: type === 'VIRTUAL_GLASS',
      contactlessEnabled: true,
      onlinePaymentsEnabled: true,
      atmWithdrawalsEnabled: type !== 'VIRTUAL_GLASS',
      internationalEnabled: true,
      monthlySpendLimitMinor: 500000,
      monthlyWithdrawalLimitMinor: type === 'VIRTUAL_GLASS' ? 0 : 200000,
      currentMonthSpentMinor: 0,
      currentMonthWithdrawnMinor: 0,
    };
    set((state) => ({
      cards: [newCard, ...state.cards],
    }));
    return newCard;
  },

  revealPan: (cardId: string) => {
    set({
      revealedCardId: cardId,
      revealTimeRemaining: 10,
    });
  },

  hidePan: () => {
    set({
      revealedCardId: null,
      revealTimeRemaining: 0,
    });
  },

  decrementRevealTimer: () => {
    const { revealTimeRemaining, hidePan } = get();
    if (revealTimeRemaining <= 1) {
      hidePan();
    } else {
      set({ revealTimeRemaining: revealTimeRemaining - 1 });
    }
  },

  getCardByAccount: (accountId: string) => {
    return get().cards.find((c) => c.accountId === accountId);
  },
}));
