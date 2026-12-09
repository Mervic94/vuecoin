CREATE OR REPLACE FUNCTION public.create_user_wallet()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
 INSERT INTO public.wallets(user_id,balance,balance_vuc,balance_xof,currency)
 VALUES (NEW.id,0,0,0,'VUC') ON CONFLICT (user_id) DO NOTHING;
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.create_user_wallet() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER on_auth_user_created_wallet AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_user_wallet();
INSERT INTO public.wallets(user_id,balance,balance_vuc,balance_xof,currency)
SELECT u.id,0,0,0,'VUC' FROM auth.users u WHERE NOT EXISTS (SELECT 1 FROM public.wallets w WHERE w.user_id=u.id) ON CONFLICT (user_id) DO NOTHING;
GRANT SELECT ON public.wallets,public.profiles TO authenticated;
GRANT ALL ON public.wallets TO service_role;
GRANT SELECT ON public.token_rates,public.payment_methods TO anon,authenticated;
REVOKE INSERT,UPDATE,DELETE ON public.wallets FROM anon,authenticated;
CREATE OR REPLACE FUNCTION public.set_wallet_updated_at() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$ BEGIN NEW.updated_at=now(); RETURN NEW; END; $$;
CREATE TRIGGER wallets_updated_at BEFORE UPDATE ON public.wallets FOR EACH ROW EXECUTE FUNCTION public.set_wallet_updated_at();
ALTER TABLE public.transactions ADD CONSTRAINT transactions_payment_method_id_fkey FOREIGN KEY(payment_method_id) REFERENCES public.payment_methods(id) NOT VALID;