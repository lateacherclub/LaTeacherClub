CREATE TABLE public.club_announcements (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 160), body text NOT NULL CHECK (char_length(trim(body)) BETWEEN 1 AND 5000), user_id uuid NOT NULL DEFAULT auth.uid(), created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.club_announcements TO authenticated;
GRANT ALL ON public.club_announcements TO service_role;
ALTER TABLE public.club_announcements ENABLE ROW LEVEL SECURITY;
CREATE POLICY announcements_read ON public.club_announcements FOR SELECT TO authenticated USING ((select public.can_view((select auth.uid()))));
CREATE POLICY announcements_insert ON public.club_announcements FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'admin')) AND user_id = (select auth.uid()));
CREATE POLICY announcements_update ON public.club_announcements FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY announcements_delete ON public.club_announcements FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX club_announcements_created_idx ON public.club_announcements(created_at DESC);
CREATE INDEX club_announcements_user_idx ON public.club_announcements(user_id);
CREATE TABLE public.resource_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 160), body text NOT NULL CHECK (char_length(trim(body)) BETWEEN 1 AND 5000), user_id uuid NOT NULL DEFAULT auth.uid(), status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'fulfilled')), created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resource_requests TO authenticated;
GRANT ALL ON public.resource_requests TO service_role;
ALTER TABLE public.resource_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY requests_read ON public.resource_requests FOR SELECT TO authenticated USING ((select public.can_view((select auth.uid()))));
CREATE POLICY requests_insert ON public.resource_requests FOR INSERT TO authenticated WITH CHECK ((select public.can_view((select auth.uid()))) AND user_id = (select auth.uid()));
CREATE POLICY requests_update ON public.resource_requests FOR UPDATE TO authenticated USING ((select public.can_view((select auth.uid()))) AND (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')))) WITH CHECK ((select public.can_view((select auth.uid()))) AND (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin'))));
CREATE POLICY requests_delete ON public.resource_requests FOR DELETE TO authenticated USING ((select public.can_view((select auth.uid()))) AND (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin'))));
CREATE INDEX resource_requests_user_idx ON public.resource_requests(user_id, created_at DESC);
CREATE INDEX resource_requests_created_idx ON public.resource_requests(created_at DESC);
CREATE TABLE public.request_replies (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), request_id uuid NOT NULL REFERENCES public.resource_requests(id) ON DELETE CASCADE, body text NOT NULL CHECK (char_length(trim(body)) BETWEEN 1 AND 5000), user_id uuid NOT NULL DEFAULT auth.uid(), created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.request_replies TO authenticated;
GRANT ALL ON public.request_replies TO service_role;
ALTER TABLE public.request_replies ENABLE ROW LEVEL SECURITY;
CREATE POLICY replies_read ON public.request_replies FOR SELECT TO authenticated USING ((select public.can_view((select auth.uid()))));
CREATE POLICY replies_insert ON public.request_replies FOR INSERT TO authenticated WITH CHECK ((select public.can_view((select auth.uid()))) AND user_id = (select auth.uid()));
CREATE POLICY replies_delete ON public.request_replies FOR DELETE TO authenticated USING ((select public.can_view((select auth.uid()))) AND (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin'))));
CREATE INDEX request_replies_request_idx ON public.request_replies(request_id, created_at);
CREATE INDEX request_replies_user_idx ON public.request_replies(user_id);