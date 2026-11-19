ALTER TABLE public.resources ADD COLUMN levels text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.resources ADD COLUMN skills text[] NOT NULL DEFAULT '{}';
UPDATE public.resources SET levels = ARRAY[level], skills = ARRAY[skill];
ALTER TABLE public.resources ALTER COLUMN level SET DEFAULT '';
ALTER TABLE public.resources ALTER COLUMN skill SET DEFAULT '';
COMMENT ON COLUMN public.resources.level IS 'DEPRECATED: replaced by levels';
COMMENT ON COLUMN public.resources.skill IS 'DEPRECATED: replaced by skills';