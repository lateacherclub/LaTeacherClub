ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'teacher';

CREATE OR REPLACE FUNCTION public.can_edit(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role::text in ('admin','teacher'))
$$;

DROP POLICY "Admins can add resources" ON public.resources;
DROP POLICY "Admins can update resources" ON public.resources;
DROP POLICY "Admins can delete resources" ON public.resources;
CREATE POLICY "Editors can add resources" ON public.resources FOR INSERT TO authenticated WITH CHECK (public.can_edit(auth.uid()));
CREATE POLICY "Editors can update resources" ON public.resources FOR UPDATE TO authenticated USING (public.can_edit(auth.uid()));
CREATE POLICY "Editors can delete resources" ON public.resources FOR DELETE TO authenticated USING (public.can_edit(auth.uid()));

DROP POLICY "Admins can upload QR images" ON storage.objects;
DROP POLICY "Admins can update QR images" ON storage.objects;
DROP POLICY "Admins can delete QR images" ON storage.objects;
CREATE POLICY "Editors can upload QR images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'qr-codes' AND public.can_edit(auth.uid()));
CREATE POLICY "Editors can update QR images" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'qr-codes' AND public.can_edit(auth.uid()));
CREATE POLICY "Editors can delete QR images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'qr-codes' AND public.can_edit(auth.uid()));