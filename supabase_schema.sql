-- ============================================================
-- SAWAH Database Schema for Supabase
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- 1. Users Profile Table (linked to Supabase Auth)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE,
    country TEXT DEFAULT '',
    primary_language TEXT DEFAULT 'en',
    last_login TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Trips Table
CREATE TABLE IF NOT EXISTS public.trips (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    title TEXT,
    destination TEXT DEFAULT 'Egypt',
    start_date DATE,
    end_date DATE,
    duration INTEGER,
    budget DECIMAL(10, 2) DEFAULT 0,
    status TEXT DEFAULT 'planned' CHECK (status IN ('planned', 'active', 'completed')),
    trip_data JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Guides Table
CREATE TABLE IF NOT EXISTS public.guides (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    rating DECIMAL(2, 1) DEFAULT 5.0,
    languages TEXT,
    description TEXT,
    image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Souvenirs Table
CREATE TABLE IF NOT EXISTS public.souvenirs (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT,
    price DECIMAL(10, 2),
    image_url TEXT DEFAULT '',
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Row Level Security (RLS) Policies
-- ============================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.souvenirs ENABLE ROW LEVEL SECURITY;

-- Users: can only read/update own data
CREATE POLICY "Users: own data only" ON public.users
    FOR ALL USING (auth.uid() = id);

-- Trips: users can only see/manage own trips
CREATE POLICY "Trips: own trips only" ON public.trips
    FOR ALL USING (auth.uid() = user_id);

-- Allow anonymous trip insert (for guest users)
CREATE POLICY "Trips: allow anonymous insert" ON public.trips
    FOR INSERT WITH CHECK (user_id IS NULL OR auth.uid() = user_id);

-- Guides and Souvenirs: public read
CREATE POLICY "Guides: public read" ON public.guides
    FOR SELECT USING (true);

CREATE POLICY "Souvenirs: public read" ON public.souvenirs
    FOR SELECT USING (true);

-- ============================================================
-- Seed Data: Guides
-- ============================================================
INSERT INTO public.guides (name, rating, languages, description) VALUES
('Ahmed Hassan', 4.9, 'English, French', 'Certified Egyptologist with 10 years of experience.'),
('Sarah Karim', 5.0, 'English, German', 'Specializes in food tours and Islamic Cairo.')
ON CONFLICT DO NOTHING;

-- ============================================================
-- Seed Data: Souvenirs
-- ============================================================
INSERT INTO public.souvenirs (name, category, price, description) VALUES
('Papyrus Scroll',       'Handcrafts', 150.00, 'Authentic hand-painted papyrus.'),
('Alabaster Vase',       'Handcrafts', 450.00, 'Hand-carved alabaster from Luxor.'),
('Egyptian Cotton Scarf','Textiles',   250.00, 'Premium 100% Egyptian cotton scarf.'),
('Galabeya',             'Textiles',   600.00, 'Traditional Egyptian loose-fitting dress.'),
('Saffron Spice',        'Spices',     200.00, 'High quality Aswan saffron.'),
('Hibiscus (Karkade)',   'Spices',      80.00, 'Dried hibiscus flowers for traditional tea.')
ON CONFLICT DO NOTHING;
