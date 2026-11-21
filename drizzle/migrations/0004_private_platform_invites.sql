CREATE OR REPLACE FUNCTION public.can_view(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role::text in ('admin','teacher'))
$$;

DROP POLICY "Anyone can view resources" ON public.resources;
CREATE POLICY "Members can view resources" ON public.resources FOR SELECT TO authenticated USING (public.can_view(auth.uid()));
REVOKE SELECT ON public.resources FROM anon;

DROP POLICY "Anyone can view level folders" ON public.level_folders;
CREATE POLICY "Members can view level folders" ON public.level_folders FOR SELECT TO authenticated USING (public.can_view(auth.uid()));
REVOKE SELECT ON public.level_folders FROM anon;

DROP POLICY "Anyone can view QR images" ON storage.objects;
CREATE POLICY "Members can view QR images" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'qr-codes' AND public.can_view(auth.uid()));

CREATE TABLE public.members (
  user_id uuid PRIMARY KEY,
  email text NOT NULL,
  status text NOT NULL DEFAULT 'invited' CHECK (status IN ('invited','pending','active','revoked')),
  invited_at timestamptz NOT NULL DEFAULT now(),
  accepted_at timestamptz,
  approved_at timestamptz
);
GRANT SELECT ON public.members TO authenticated;
GRANT ALL ON public.members TO service_role;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin or self can view member record" ON public.members FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR auth.uid() = user_id);