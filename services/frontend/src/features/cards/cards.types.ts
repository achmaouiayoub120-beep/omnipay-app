/**
 * Types stricts pour la gestion des cartes bancaires OmniPay
 */

export type CardType = 'ULTRA_PLATINUM' | 'CLASSIC_EMERALD' | 'VIRTUAL_GLASS';
export type CardNetwork = 'VISA' | 'MASTERCARD' | 'AMEX';
export type CardSurfaceVariant = 'gold-dark' | 'platinum-silver' | 'obsidian-gold' | 'champagne-gold';

export type CardControlKey =
  | 'onlinePaymentsEnabled'
  | 'contactlessEnabled'
  | 'atmWithdrawalsEnabled'
  | 'internationalEnabled';

export interface CardDTO {
  id: string;
  accountId: string;
  cardholderName: string;
  type: CardType;
  network?: CardNetwork;
  surfaceVariant?: CardSurfaceVariant;
  tierLabel?: string;
  maskedPan: string;
  fullPan: string;
  lastFour: string;
  expiryMonth: number;
  expiryYear: number;
  cvv: string;
  isFrozen: boolean;
  isVirtual: boolean;
  contactlessEnabled: boolean;
  onlinePaymentsEnabled?: boolean;
  atmWithdrawalsEnabled?: boolean;
  internationalEnabled?: boolean;
  monthlySpendLimitMinor: number;
  monthlyWithdrawalLimitMinor?: number;
  currentMonthSpentMinor: number;
  currentMonthWithdrawnMinor?: number;
}

export interface CardsState {
  cards: CardDTO[];
  revealedCardId: string | null;
  revealTimeRemaining: number;
  toggleFreeze: (cardId: string) => void;
  toggleControl: (cardId: string, control: CardControlKey) => void;
  updateLimits: (
    cardId: string,
    monthlySpendLimitMinor: number,
    monthlyWithdrawalLimitMinor: number
  ) => void;
  requestNewCard: (cardholderName: string, type: CardType) => CardDTO;
  revealPan: (cardId: string) => void;
  hidePan: () => void;
  decrementRevealTimer: () => void;
  getCardByAccount: (accountId: string) => CardDTO | undefined;
}
