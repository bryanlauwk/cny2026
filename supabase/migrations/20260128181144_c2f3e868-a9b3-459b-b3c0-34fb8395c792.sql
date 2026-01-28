-- Table 1: cny_songs - stores cached video data
CREATE TABLE public.cny_songs (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  channel_title TEXT NOT NULL,
  thumbnail TEXT NOT NULL,
  published_at TIMESTAMPTZ NOT NULL,
  view_count BIGINT NOT NULL DEFAULT 0,
  like_count BIGINT NOT NULL DEFAULT 0,
  comment_count BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Table 2: cache_metadata - tracks last update time
CREATE TABLE public.cache_metadata (
  id TEXT PRIMARY KEY,
  last_updated TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on both tables
ALTER TABLE public.cny_songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cache_metadata ENABLE ROW LEVEL SECURITY;

-- Public read access for cny_songs (no auth required for viewing)
CREATE POLICY "Anyone can read cny_songs"
  ON public.cny_songs
  FOR SELECT
  USING (true);

-- Public read access for cache_metadata
CREATE POLICY "Anyone can read cache_metadata"
  ON public.cache_metadata
  FOR SELECT
  USING (true);

-- No INSERT/UPDATE/DELETE policies for clients - only edge function (service role) can write