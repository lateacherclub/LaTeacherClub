ALTER TABLE public.resources ADD COLUMN qr_image_url text;
ALTER TABLE public.resources ADD COLUMN keep_original_link boolean NOT NULL DEFAULT false;

CREATE POLICY "Anyone can view QR images" ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'qr-codes');
CREATE POLICY "Admins can upload QR images" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'qr-codes' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update QR images" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'qr-codes' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete QR images" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'qr-codes' AND public.has_role(auth.uid(), 'admin'));