import { create } from 'zustand';

export interface SupportTicket {
  id: string;
  subjectFr: string;
  subjectEn: string;
  status: 'RESOLVED' | 'IN_PROGRESS' | 'REPLIED';
  dateLabel: string;
  messages: { sender: 'user' | 'agent'; text: string; time: string }[];
}

export interface NotificationItem {
  id: string;
  titleFr: string;
  titleEn: string;
  detailFr: string;
  detailEn: string;
  timeLabel: string;
  unread: boolean;
  kind: 'security' | 'transfer' | 'telegram';
}

interface UserProfileOverrides {
  fullName: string;
  email: string;
  city: string;
  phone: string;
}

interface SettingsState {
  profile: UserProfileOverrides;
  sidebarCollapsed: boolean;
  notificationsEnabled: boolean;
  emailNotificationsEnabled: boolean;
  pushNotificationsEnabled: boolean;
  privacyModeEnabled: boolean;
  biometricEnabled: boolean;
  extraSavingsOpened: boolean;
  extraInvestmentOpened: boolean;
  favoriteBeneficiaryIds: string[];
  tickets: SupportTicket[];
  notifications: NotificationItem[];

  toggleSidebarCollapsed: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  updateProfile: (patch: Partial<UserProfileOverrides>) => void;
  toggleSetting: (
    key:
      | 'notificationsEnabled'
      | 'emailNotificationsEnabled'
      | 'pushNotificationsEnabled'
      | 'privacyModeEnabled'
      | 'biometricEnabled'
  ) => void;
  toggleFavoriteBeneficiary: (id: string) => void;
  markAllNotificationsRead: () => void;
  openExtraAccount: (kind: 'savings' | 'investment') => void;
  createSupportTicket: (subject: string, message: string) => SupportTicket;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  sidebarCollapsed: (() => {
    try {
      return localStorage.getItem('omnipay.sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  })(),
  profile: {
    fullName: '',
    email: 'client.prive@omnipay.ma',
    city: 'Casablanca, Maroc',
    phone: '+212 6 12 34 56 78',
  },
  notificationsEnabled: true,
  emailNotificationsEnabled: true,
  pushNotificationsEnabled: true,
  privacyModeEnabled: true,
  biometricEnabled: false,
  extraSavingsOpened: true,
  extraInvestmentOpened: true,
  favoriteBeneficiaryIds: ['ben-bob'],
  notifications: [
    {
      id: 'notif-1',
      titleFr: 'Session Zero-Trust vérifiée',
      titleEn: 'Zero-Trust session verified',
      detailFr: 'Double authentification MFA validée via @OmniPay_ESTC_Bot.',
      detailEn: 'Strong MFA authentication verified via @OmniPay_ESTC_Bot.',
      timeLabel: 'À l’instant',
      unread: true,
      kind: 'telegram',
    },
    {
      id: 'notif-2',
      titleFr: 'Virement SEPA compensé',
      titleEn: 'SEPA transfer settled',
      detailFr: '+500,00 $ crédités sur votre Compte Principal.',
      detailEn: '+$500.00 credited to your Main Account.',
      timeLabel: '14:32',
      unread: true,
      kind: 'transfer',
    },
    {
      id: 'notif-3',
      titleFr: 'Audit eBPF Falco nominal',
      titleEn: 'eBPF Falco check nominal',
      detailFr: '0 anomalie runtime détectée sur le cluster.',
      detailEn: '0 runtime anomalies detected across cluster.',
      timeLabel: 'Hier',
      unread: true,
      kind: 'security',
    },
  ],
  tickets: [
    {
      id: '#SUP-2025-7843',
      subjectFr: 'Validation plafond virement instantané',
      subjectEn: 'Instant transfer limit validation',
      status: 'RESOLVED',
      dateLabel: '24 Nov. 2025',
      messages: [
        {
          sender: 'user',
          text: 'Bonjour, je souhaite confirmer mon plafond journalier SEPA.',
          time: '09:15',
        },
        {
          sender: 'agent',
          text: 'Votre plafond Ultra Platinum est bien réglé à 15 000,00 $ / mois avec protection Zero-Trust active.',
          time: '09:18',
        },
      ],
    },
    {
      id: '#SUP-2025-7721',
      subjectFr: 'Activation alerte Telegram SCA',
      subjectEn: 'Telegram SCA alert activation',
      status: 'IN_PROGRESS',
      dateLabel: '22 Nov. 2025',
      messages: [
        {
          sender: 'user',
          text: 'Vérification du jumelage avec @OmniPay_ESTC_Bot.',
          time: '16:40',
        },
      ],
    },
    {
      id: '#SUP-2025-7610',
      subjectFr: 'Renouvellement clé matérielle FIDO2',
      subjectEn: 'FIDO2 hardware key renewal',
      status: 'REPLIED',
      dateLabel: '20 Nov. 2025',
      messages: [
        {
          sender: 'agent',
          text: 'Votre clé YubiKey 5C NFC est prête pour l’authentification sans mot de passe.',
          time: '11:05',
        },
      ],
    },
  ],

  toggleSidebarCollapsed: () =>
    set((state) => {
      const next = !state.sidebarCollapsed;
      try {
        localStorage.setItem('omnipay.sidebar_collapsed', String(next));
      } catch {
        // ignore
      }
      return { sidebarCollapsed: next };
    }),

  setSidebarCollapsed: (collapsed) => {
    try {
      localStorage.setItem('omnipay.sidebar_collapsed', String(collapsed));
    } catch {
      // ignore
    }
    set({ sidebarCollapsed: collapsed });
  },

  updateProfile: (patch) =>
    set((state) => ({
      profile: { ...state.profile, ...patch },
    })),

  toggleSetting: (key) =>
    set((state) => ({
      [key]: !state[key],
    })),

  toggleFavoriteBeneficiary: (id) =>
    set((state) => {
      const exists = state.favoriteBeneficiaryIds.includes(id);
      return {
        favoriteBeneficiaryIds: exists
          ? state.favoriteBeneficiaryIds.filter((x) => x !== id)
          : [...state.favoriteBeneficiaryIds, id],
      };
    }),

  markAllNotificationsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, unread: false })),
    })),

  openExtraAccount: (kind) =>
    set(() => (kind === 'savings' ? { extraSavingsOpened: true } : { extraInvestmentOpened: true })),

  createSupportTicket: (subject, message) => {
    const id = `#SUP-2026-${Math.floor(1000 + Math.random() * 8999)}`;
    const ticket: SupportTicket = {
      id,
      subjectFr: subject,
      subjectEn: subject,
      status: 'IN_PROGRESS',
      dateLabel: new Date().toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      messages: [
        {
          sender: 'user',
          text: message,
          time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    };
    set((state) => ({
      tickets: [ticket, ...state.tickets],
    }));
    return ticket;
  },
}));
