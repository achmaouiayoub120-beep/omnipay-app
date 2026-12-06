import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Button,
  Input,
} from '@/shared/ui';
import { notifyTelegram } from '@/shared/lib/notifications.api';
import { Key, ShieldCheck, PaperPlaneTilt, CheckCircle } from '@phosphor-icons/react';

export interface ForgotPasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialUsername?: string;
}

export function ForgotPasswordDialog({
  open,
  onOpenChange,
  initialUsername = '',
}: ForgotPasswordDialogProps) {
  const [identifier, setIdentifier] = useState(initialUsername);
  const [sent, setSent] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) return;
    setIsSending(true);
    await notifyTelegram(
      identifier.trim(),
      `Demande de réinitialisation de mot de passe initiée pour l'identifiant "${identifier.trim()}". Validation administrateur requise.`,
      'SÉCURITÉ ACCÈS'
    );
    setIsSending(false);
    setSent(true);
  };

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setSent(false);
    }
    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 text-gold-400 mb-1">
            <Key className="h-5 w-5 shrink-0" />
            <span className="caption-3 tracking-wide">Procédure Zero-Trust</span>
          </div>
          <DialogTitle className="heading-6 text-platinum-50">
            Récupération d’accès privé
          </DialogTitle>
          <DialogDescription>
            Par sécurité bancaire, aucun mot de passe n’est réinitialisé sans validation de l’administrateur de sécurité.
          </DialogDescription>
        </DialogHeader>

        {sent ? (
          <div className="py-4 space-y-4">
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
              <div className="space-y-1 caption-4 text-platinum-200">
                <p className="font-semibold text-platinum-50">Demande transmise</p>
                <p className="text-platinum-400">
                  Une alerte de vérification d’identité a été transmise au canal de supervision pour{' '}
                  <strong className="text-platinum-50">{identifier.trim()}</strong>.
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="primary" size="sm" onClick={() => handleClose(false)}>
                Fermer
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 py-2">
            <Input
              label="Identifiant bancaire concerné"
              placeholder="ex : alice"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />

            <div className="p-3 rounded-lg bg-obsidian-950/70 border border-obsidian-700/70 caption-5 text-platinum-400 flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 text-gold-400 shrink-0 mt-0.5" />
              <span>
                Comptes de démonstration actifs : <code className="font-mono text-platinum-200">alice</code> (
                <code className="font-mono">alice-demo-pass</code>), <code className="font-mono text-platinum-200">bob</code> (
                <code className="font-mono">bob-demo-pass</code>), <code className="font-mono text-platinum-200">admin</code> /{' '}
                <code className="font-mono text-platinum-200">auditor</code> (<code className="font-mono">password</code>).
              </span>
            </div>

            <DialogFooter className="gap-2 sm:gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => handleClose(false)}>
                Annuler
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={isSending}
                disabled={!identifier.trim()}
              >
                <PaperPlaneTilt className="h-4 w-4 shrink-0" />
                <span>Notifier le support sécurité</span>
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
