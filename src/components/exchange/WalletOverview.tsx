
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Wallet, RefreshCw, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { walletValues } from '@/lib/wallet-values';

const format = (value: number, digits = 2) => value.toLocaleString('fr-FR', { maximumFractionDigits: digits });
const kycLabels: Record<string, string> = {
  pending: 'En attente', verified: 'Vérifiée', approved: 'Vérifiée',
  rejected: 'Refusée', submitted: 'En cours', in_review: 'En cours',
};

const WalletOverview = () => {
  const { user } = useAuth();
  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ['wallet-overview', user?.id],
    enabled: Boolean(user),
    refetchInterval: 30_000,
    queryFn: async () => {
      if (!user) return null;
      const [wallet, rates, profile] = await Promise.all([
        supabase.from('wallets').select('balance_vuc,balance_xof').eq('user_id', user.id).maybeSingle(),
        supabase.from('token_rates').select('vuc_to_xof,vuc_to_usdt,updated_at').order('updated_at', { ascending: false }).limit(1).maybeSingle(),
        supabase.from('profiles').select('kyc_status').eq('id', user.id).maybeSingle(),
      ]);
      if (wallet.error) throw wallet.error;
      if (profile.error) throw profile.error;
      return { wallet: wallet.data, rates: rates.error ? null : rates.data, profile: profile.data };
    },
  });
  const values = walletValues(data?.wallet?.balance_vuc ?? null, data?.rates ?? null);

  return (
    <Card className="p-6 shadow-sm" aria-label="Mon portefeuille">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2 min-w-0">
          <Wallet className="h-5 w-5 shrink-0 text-accent" />
          <h2 className="text-xl font-semibold">Mon Portefeuille</h2>
        </div>
        {user && <Button variant="ghost" size="icon" aria-label="Actualiser le portefeuille" title="Actualiser le portefeuille" disabled={isFetching} onClick={() => refetch()} className="shrink-0">
          <RefreshCw className={`h-4 w-4 ${isFetching ? 'motion-safe:animate-spin' : ''}`} />
        </Button>}
      </div>
      {!user ? <Button asChild variant="outline" className="w-full"><Link to="/auth">Se connecter</Link></Button>
        : isLoading ? <p role="status" className="text-muted-foreground">Chargement...</p>
        : isError ? <div role="alert" className="space-y-3"><p className="text-destructive">Portefeuille indisponible.</p><Button variant="outline" onClick={() => refetch()}>Réessayer</Button></div>
        : !data?.wallet ? <p role="status" className="text-muted-foreground">Portefeuille en cours d'ouverture.</p>
        : <div className="space-y-4">
          <div className="border-b border-border pb-4">
            <p className="text-sm text-muted-foreground">Solde VueCoins</p>
            <p className="text-2xl font-semibold break-words" data-testid="vuc-balance">{format(values.vuc, 4)} <span className="text-base text-muted-foreground">VUC</span></p>
          </div>
          <dl className="space-y-3 text-sm">
            <div className="flex flex-wrap justify-between gap-2"><dt>Contre-valeur XOF</dt><dd className="font-semibold break-all">{values.xof === null ? 'Indisponible' : `${format(values.xof)} XOF`}</dd></div>
            <div className="flex flex-wrap justify-between gap-2"><dt>Contre-valeur USDT</dt><dd className="font-semibold break-all">{values.usdt === null ? 'Indisponible' : `${format(values.usdt, 6)} USDT`}</dd></div>
            <div className="flex flex-wrap justify-between gap-2"><dt>Solde XOF</dt><dd className="font-semibold break-all">{format(data.wallet.balance_xof ?? 0)} XOF</dd></div>
          </dl>
          {data.rates && values.xof !== null && <p className="text-xs text-muted-foreground">1 VUC = {format(data.rates.vuc_to_xof ?? 0)} XOF</p>}
          <div className="border-t border-border pt-4 flex flex-wrap items-center justify-between gap-2">
            <Link to="/profile" className="inline-flex items-center gap-1 text-sm text-primary underline-offset-4 hover:underline"><ShieldCheck className="h-4 w-4" />Identité</Link>
            <Badge variant="secondary">{data.profile ? kycLabels[data.profile.kyc_status ?? 'pending'] ?? 'À vérifier' : 'À compléter'}</Badge>
          </div>
        </div>}
    </Card>
  );
};

export default WalletOverview;
