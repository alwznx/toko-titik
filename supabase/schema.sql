-- ==============================================================================
-- TOKO TITIK DATABASE SCHEMA (SUPABASE POSTGRESQL)
-- ==============================================================================

-- 1. Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create 'products' table
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'sembako',
    description TEXT,
    price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
    original_price NUMERIC(12, 2) CHECK (original_price >= 0),
    stock INTEGER NOT NULL DEFAULT 10 CHECK (stock >= 0),
    unit TEXT NOT NULL DEFAULT '1 Pcs',
    image_url TEXT,
    badge TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'draft', 'archived')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create 'orders' table
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number TEXT NOT NULL UNIQUE,
    customer_name TEXT NOT NULL,
    wa_number TEXT NOT NULL,
    address TEXT NOT NULL,
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    total_price NUMERIC(12, 2) NOT NULL CHECK (total_price >= 0),
    payment_method TEXT NOT NULL DEFAULT 'COD (Bayar di Tempat)',
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- 5. Products RLS Policies
-- Anyone can view active products in customer catalog
CREATE POLICY "Public can view active products"
    ON public.products
    FOR SELECT
    USING (status = 'active');

-- Authenticated admins can perform all actions on products
CREATE POLICY "Admins have full access to products"
    ON public.products
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- 6. Orders RLS Policies
-- Anyone (customers) can insert new orders when placing a WhatsApp order
CREATE POLICY "Customers can place orders"
    ON public.orders
    FOR INSERT
    TO public
    WITH CHECK (true);

-- Authenticated admins can view and update all orders
CREATE POLICY "Admins have full access to orders"
    ON public.orders
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- 7. Seed Initial Grocery Products Data
INSERT INTO public.products (name, category, description, price, original_price, stock, unit, image_url, badge, status)
VALUES
    ('Beras Pandan Wangi Premium', 'sembako', 'Beras pulen alami beraroma wangi pandan tanpa pemutih & pengawet.', 78000, 82000, 35, '5 Kg', 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80', 'Terlaris', 'active'),
    ('Minyak Goreng Sawit Murni', 'sembako', 'Minyak kelapa sawit pilihan bermutu tinggi, jernih & kaya Vitamin A.', 36500, 39000, 50, '2 Liter Pouch', 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80', 'Promo', 'active'),
    ('Gula Pasir Kristal Putih', 'sembako', 'Gula tebu kristal alami putih higienis untuk kebutuhan sehari-hari.', 17500, NULL, 60, '1 Kg', 'https://images.unsplash.com/photo-1581441363689-1f3c3c414635?auto=format&fit=crop&w=600&q=80', NULL, 'active'),
    ('Telur Ayam Negeri Segar', 'sembako', 'Telur ayam segar langsung dari peternakan lokal, cangkang tebal & bersih.', 29000, 31000, 40, '1 Kg (~16 Butir)', 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=600&q=80', 'Segar Tiap Hari', 'active'),
    ('Tepung Terigu Serbaguna Segitiga', 'bumbu', 'Tepung terigu protein sedang cocok untuk kue, martabak, dan gorengan.', 13000, NULL, 45, '1 Kg', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80', NULL, 'active'),
    ('Kecap Manis Kedelai Hitam', 'bumbu', 'Kecap manis kental dari kedelai hitam Malika berkualitas tinggi.', 22500, 24500, 30, '520 ml Pouch', 'https://images.unsplash.com/photo-1614961908591-667cb7c35520?auto=format&fit=crop&w=600&q=80', 'Favorit', 'active'),
    ('Susu UHT Fresh Full Cream', 'minuman', 'Susu sapi cair segar bernutrisi tinggi dengan kalsium dan fosfor seimbang.', 19500, NULL, 40, '1 Liter', 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80', NULL, 'active'),
    ('Kopi Bubuk Robusta Spesial', 'minuman', 'Biji kopi pilihan dengan aroma harum mantap untuk seduhan pagi Anda.', 14500, NULL, 50, '165 Gram', 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80', NULL, 'active'),
    ('Teh Celup Melati Wangi', 'minuman', 'Teh hitam berpadu bunga melati asli beraroma menenangkan.', 9000, NULL, 70, 'Kotak 25s', 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80', NULL, 'active'),
    ('Sunlight Sabun Cuci Piring Jeruk Nipis', 'rumah', 'Formula ekstrak jeruk nipis asli ampuh bersihkan lemak membandel 10x lebih cepat.', 16000, 18000, 55, '700 ml Refill', 'https://images.unsplash.com/photo-1585670210693-e7fdd16b142e?auto=format&fit=crop&w=600&q=80', 'Hemat', 'active'),
    ('Sabun Mandi Antibakteri Cair', 'rumah', 'Perlindungan kuman mutakhir dengan busa lembut dan wangi segar tahan lama.', 24000, NULL, 35, '450 ml Refill', 'https://images.unsplash.com/photo-1608248597359-59368d40a0fd?auto=format&fit=crop&w=600&q=80', NULL, 'active'),
    ('Paket Indomie Goreng Spesial', 'instan', 'Mi instan goreng legendaris dengan bumbu gurih lengkap dan bawang goreng renyah.', 15500, 17000, 80, '5 Bungkus (Bundle)', 'https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=600&q=80', 'Favorit', 'active')
ON CONFLICT DO NOTHING;

-- ==============================================================================
-- 8. SUPABASE STORAGE SETUP (product-images Bucket & Storage Policies)
-- ==============================================================================

-- Create public storage bucket for product images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'product-images',
    'product-images',
    true,
    5242880, -- 5 MB max per image
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Storage RLS: Public read access for product images
CREATE POLICY "Public can view product images"
    ON storage.objects
    FOR SELECT
    USING (bucket_id = 'product-images');

-- Storage RLS: Authenticated admins can upload product images
CREATE POLICY "Authenticated admins can upload product images"
    ON storage.objects
    FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'product-images');

-- Storage RLS: Authenticated admins can update product images
CREATE POLICY "Authenticated admins can update product images"
    ON storage.objects
    FOR UPDATE
    TO authenticated
    USING (bucket_id = 'product-images')
    WITH CHECK (bucket_id = 'product-images');

-- Storage RLS: Authenticated admins can delete product images
CREATE POLICY "Authenticated admins can delete product images"
    ON storage.objects
    FOR DELETE
    TO authenticated
    USING (bucket_id = 'product-images');

-- ==============================================================================
-- 9. DYNAMIC CATEGORIES TABLE & POLICIES
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

-- Public can view all active categories
CREATE POLICY "Public can view active categories"
    ON public.categories
    FOR SELECT
    USING (is_active = true);

-- Authenticated admins can view all categories (including inactive)
CREATE POLICY "Authenticated admins can select all categories"
    ON public.categories
    FOR SELECT
    TO authenticated
    USING (true);

-- Authenticated admins can insert new categories
CREATE POLICY "Authenticated admins can insert categories"
    ON public.categories
    FOR INSERT
    TO authenticated
    WITH CHECK (true);

-- Authenticated admins can update categories
CREATE POLICY "Authenticated admins can update categories"
    ON public.categories
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Authenticated admins can delete categories
CREATE POLICY "Authenticated admins can delete categories"
    ON public.categories
    FOR DELETE
    TO authenticated
    USING (true);

-- Seed initial categories
INSERT INTO public.categories (id, name, is_active)
VALUES
    ('sembako', 'Sembako', true),
    ('bumbu', 'Bumbu & Dapur', true),
    ('minuman', 'Minuman', true),
    ('rumah', 'Kebutuhan Rumah', true),
    ('instan', 'Makanan Cepat Saji', true)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, is_active = EXCLUDED.is_active;

-- ==============================================================================
-- 10. DYNAMIC STORE SETTINGS TABLE & POLICIES (Single-Row Configuration)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.store_settings (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    store_name TEXT NOT NULL DEFAULT 'Toko Titik',
    wa_number TEXT NOT NULL DEFAULT '6281234567890',
    marquee_text TEXT NOT NULL DEFAULT '⚡ DISKON SPESIAL HARI INI ⚡ BELANJA MUDAH LANGSUNG KE WHATSAPP ⚡ GRATIS ONGKIR RADIUS TOKO ⚡ 100% PRODUK SEGAR & BERKUALITAS ⚡ TIMBANGAN PAS & AMANAH ⚡',
    store_address TEXT NOT NULL DEFAULT 'Jl. Melati Raya No. 42, RT 03 / RW 05, Kel. Sukamaju, Kota Bandung, Jawa Barat',
    operational_hours TEXT NOT NULL DEFAULT 'Buka Setiap Hari: 06.30 - 21.00 WIB',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;

-- Public can read store settings
CREATE POLICY "Public can view store settings"
    ON public.store_settings
    FOR SELECT
    USING (true);

-- Authenticated admins can manage store settings
CREATE POLICY "Authenticated admins can manage store settings"
    ON public.store_settings
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Seed initial store settings row
INSERT INTO public.store_settings (id, store_name, wa_number, marquee_text, store_address, operational_hours)
VALUES (
    1,
    'Toko Titik',
    '6281234567890',
    '⚡ DISKON SPESIAL HARI INI ⚡ BELANJA MUDAH LANGSUNG KE WHATSAPP ⚡ GRATIS ONGKIR RADIUS TOKO ⚡ 100% PRODUK SEGAR & BERKUALITAS ⚡ TIMBANGAN PAS & AMANAH ⚡',
    'Jl. Melati Raya No. 42, RT 03 / RW 05, Kel. Sukamaju, Kota Bandung, Jawa Barat',
    'Buka Setiap Hari: 06.30 - 21.00 WIB'
)
ON CONFLICT (id) DO UPDATE SET
    store_name = EXCLUDED.store_name,
    wa_number = EXCLUDED.wa_number,
    marquee_text = EXCLUDED.marquee_text,
    store_address = EXCLUDED.store_address,
    operational_hours = EXCLUDED.operational_hours,
    updated_at = timezone('utc'::text, now());

