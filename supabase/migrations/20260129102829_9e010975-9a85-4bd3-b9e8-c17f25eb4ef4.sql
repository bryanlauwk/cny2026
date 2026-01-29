-- Add previous_rank column for trend tracking
ALTER TABLE public.cny_songs ADD COLUMN previous_rank INTEGER;