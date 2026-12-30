import { useAuthStore } from '@/features/auth/auth.store';
import { useTransferStore } from '@/features/transfers/transfers.store';
import { useCardsStore } from '@/features/cards/cards.store';
import { useJuryStore } from '@/features/jury/jury.store';
import { useTransactionsStore } from '@/features/transactions/transactions.store';
import { useAccountsStore } from '@/features/accounts/accounts.store';
import { toast } from '@/shared/ui/toast/toast.store';
import { notifyTelegram } from '@/shared/lib/notifications.api';

export type LogoutReason = 'manual' | 'inactivity';

/**
 * Déconnexion bancaire Zero-Trust : purge toutes les données sensibles en mémoire vive
 * (brouillon de virement, numéro de carte révélé, tiroirs ouverts, comptes) avant de fermer la session.
 */
export function performSecureLogout(reason: LogoutReason = 'manual'): void {
  const currentUsername = useAuthStore.getState().session?.username || 'client-omnipay';

  useTransferStore.getState().resetWizard();
  useCardsStore.getState().hidePan();
  useJuryStore.getState().closeDrawer();
  useTransactionsStore.getState().setSelectedTransaction(null);
  useAccountsStore.getState().reset();
  useAuthStore.getState().logout();

  if (reason === 'inactivity') {
    toast.warning(
      'Session expirée par sécurité',
      'Déconnexion automatique après 15 minutes d’inactivité.'
    );
    void notifyTelegram(
      currentUsername,
      'Déconnexion automatique après 15 minutes d’inactivité sur OmniPay Zero-Trust.',
      'DÉCONNEXION INACTIVITÉ'
    );
  } else {
    toast.info(
      'Session bancaire fermée',
      'Vous avez été déconnecté en toute sécurité.'
    );
    void notifyTelegram(
      currentUsername,
      'Déconnexion manuelle confirmée de votre espace bancaire OmniPay Zero-Trust.',
      'DÉCONNEXION SÉCURISÉE'
    );
  }
}
