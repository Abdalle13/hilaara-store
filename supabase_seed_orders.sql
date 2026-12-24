-- ============================================================================
-- HILAARA Store — Realistic Orders, Customers & Payments Seed Data
-- Run in Supabase SQL Editor to populate the Admin Dashboard (Overview, Orders, Customers, Audit Logs)
-- Safe to run multiple times.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
DECLARE
  v_c1 uuid := 'c1000000-0000-4000-8000-000000000001';
  v_c2 uuid := 'c1000000-0000-4000-8000-000000000002';
  v_c3 uuid := 'c1000000-0000-4000-8000-000000000003';
  v_c4 uuid := 'c1000000-0000-4000-8000-000000000004';
  v_c5 uuid := 'c1000000-0000-4000-8000-000000000005';

  v_o1 uuid := 'd1000000-0000-4000-8000-000000000001';
  v_o2 uuid := 'd1000000-0000-4000-8000-000000000002';
  v_o3 uuid := 'd1000000-0000-4000-8000-000000000003';
  v_o4 uuid := 'd1000000-0000-4000-8000-000000000004';
  v_o5 uuid := 'd1000000-0000-4000-8000-000000000005';
  v_o6 uuid := 'd1000000-0000-4000-8000-000000000006';
  v_o7 uuid := 'd1000000-0000-4000-8000-000000000007';
  v_o8 uuid := 'd1000000-0000-4000-8000-000000000008';

  v_prod_id uuid;
  v_var_id uuid;
BEGIN
  -- 1. Create 5 realistic Somali customer accounts (password: Customer123!)
  INSERT INTO auth.users (
    id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  ) VALUES
    (v_c1, 'authenticated', 'authenticated', 'fadumo.xasan@example.com',   crypt('Customer123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Fadumo Xasan Ali"}'::jsonb,   now() - interval '14 days', now()),
    (v_c2, 'authenticated', 'authenticated', 'guled.warsame@example.com',  crypt('Customer123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Guled M. Warsame"}'::jsonb,  now() - interval '11 days', now()),
    (v_c3, 'authenticated', 'authenticated', 'ayan.shire@example.com',     crypt('Customer123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Ayan Dahir Shire"}'::jsonb,  now() - interval '8 days',  now()),
    (v_c4, 'authenticated', 'authenticated', 'khadar.cismaan@example.com', crypt('Customer123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Khadar Cismaan"}'::jsonb,    now() - interval '5 days',  now()),
    (v_c5, 'authenticated', 'authenticated', 'maryan.abdi@example.com',    crypt('Customer123!', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Maryan Cabdiraxmaan"}'::jsonb, now() - interval '3 days', now())
  ON CONFLICT (id) DO NOTHING;

  -- Resolve IDs if emails already existed
  SELECT id INTO v_c1 FROM auth.users WHERE lower(email) = 'fadumo.xasan@example.com'   LIMIT 1;
  SELECT id INTO v_c2 FROM auth.users WHERE lower(email) = 'guled.warsame@example.com'  LIMIT 1;
  SELECT id INTO v_c3 FROM auth.users WHERE lower(email) = 'ayan.shire@example.com'     LIMIT 1;
  SELECT id INTO v_c4 FROM auth.users WHERE lower(email) = 'khadar.cismaan@example.com' LIMIT 1;
  SELECT id INTO v_c5 FROM auth.users WHERE lower(email) = 'maryan.abdi@example.com'    LIMIT 1;

  -- 2. Upsert customer profiles
  INSERT INTO public.profiles (id, email, full_name, phone, role, username) VALUES
    (v_c1, 'fadumo.xasan@example.com',   'Fadumo Xasan Ali',    '+252615421088', 'customer', 'fadumo_xasan'),
    (v_c2, 'guled.warsame@example.com',  'Guled M. Warsame',    '+252634812091', 'customer', 'guled_warsame'),
    (v_c3, 'ayan.shire@example.com',     'Ayan Dahir Shire',    '+252907741230', 'customer', 'ayan_shire'),
    (v_c4, 'khadar.cismaan@example.com', 'Khadar Cismaan',      '+252907619842', 'customer', 'khadar_cismaan'),
    (v_c5, 'maryan.abdi@example.com',    'Maryan Cabdiraxmaan', '+252615908812', 'customer', 'maryan_abdi')
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = EXCLUDED.full_name,
    phone = EXCLUDED.phone,
    username = COALESCE(public.profiles.username, EXCLUDED.username);

  -- Pick an existing product & variant if present
  SELECT id INTO v_prod_id FROM public.products LIMIT 1;
  SELECT id INTO v_var_id  FROM public.product_variants LIMIT 1;

  -- 3. Insert 8 realistic Orders across Somalia
  INSERT INTO public.orders (
    id, order_number, user_id, customer_name, customer_phone, customer_email,
    shipping_city, shipping_district, shipping_address,
    subtotal, delivery_fee, discount_amount, total_amount, currency,
    order_status, payment_status, payment_method, created_at
  ) VALUES
    (v_o1, 'HIL-2026-1001', v_c1, 'Fadumo Xasan Ali',    '+252615421088', 'fadumo.xasan@example.com',   'Mogadishu', 'Hodan',       'Km4 Maka Al-Mukarama Rd, Villa 12', 170.00, 3.00, 0, 173.00, 'USD', 'delivered',        'paid',                      'evc_plus',        now() - interval '6 days'),
    (v_o2, 'HIL-2026-1002', v_c2, 'Guled M. Warsame',    '+252634812091', 'guled.warsame@example.com',  'Hargeisa',  'Jigjiga Yar', 'Main Airport Rd, Block 4',           120.00, 7.00, 0, 127.00, 'USD', 'delivered',        'paid',                      'zaad',            now() - interval '5 days'),
    (v_o3, 'HIL-2026-1003', v_c3, 'Ayan Dahir Shire',    '+252907741230', 'ayan.shire@example.com',     'Garowe',    '1da August',  'Near State House Ave, Apt 3B',       145.00, 8.00, 0, 153.00, 'USD', 'confirmed',        'paid',                      'edahab',          now() - interval '3 days'),
    (v_o4, 'HIL-2026-1004', v_c4, 'Khadar Cismaan',      '+252907619842', 'khadar.cismaan@example.com', 'Bosaso',    'New Bosaso',  'Port Commercial Street, Bldg 9',     195.00, 8.00, 0, 203.00, 'USD', 'out_for_delivery', 'paid',                      'edahab',          now() - interval '2 days'),
    (v_o5, 'HIL-2026-1005', v_c5, 'Maryan Cabdiraxmaan', '+252615908812', 'maryan.abdi@example.com',    'Kismayo',   'Calanley',    'Coastal Boulevard, House 22',         95.00,10.00, 0, 105.00, 'USD', 'processing',       'paid',                      'evc_plus',        now() - interval '1 day'),
    (v_o6, 'HIL-2026-1006', v_c1, 'Fadumo Xasan Ali',    '+252615421088', 'fadumo.xasan@example.com',   'Mogadishu', 'Waberi',      '21 October Rd, Gate 5',               85.00, 5.00, 0,  90.00, 'USD', 'pending',          'pending',                   'evc_plus',        now() - interval '10 hours'),
    (v_o7, 'HIL-2026-1007', v_c2, 'Guled M. Warsame',    '+252634812091', 'guled.warsame@example.com',  'Hargeisa',  '26 June',     'Independence Square, Suite 7',       160.00, 7.00, 0, 167.00, 'USD', 'pending',          'awaiting_delivery_payment', 'pay_on_delivery', now() - interval '5 hours'),
    (v_o8, 'HIL-2026-1008', v_c3, 'Ayan Dahir Shire',    '+252907741230', 'ayan.shire@example.com',     'Mogadishu', 'Abdiaziz',    'Lido Beach Rd, Residence 8',         110.00, 3.00, 0, 113.00, 'USD', 'confirmed',        'paid',                      'evc_plus',        now() - interval '2 hours')
  ON CONFLICT (order_number) DO NOTHING;

  -- 4. Insert Order Items
  INSERT INTO public.order_items (
    id, order_id, variant_id, product_id, product_name, variant_sku, variant_size, variant_color_name, unit_price, quantity, total_price
  ) VALUES
    ('e1000000-0000-4000-8000-000000000001', v_o1, v_var_id, v_prod_id, 'Somali Silk Blend Dirac & Scarf Set', 'HIL-DRC-001-M', 'M', 'Olive Gold',   85.00, 2, 170.00),
    ('e1000000-0000-4000-8000-000000000002', v_o2, v_var_id, v_prod_id, 'Tailored Pure Linen Khamiis',         'HIL-KHM-002-L', 'L', 'Ivory Sand',  120.00, 1, 120.00),
    ('e1000000-0000-4000-8000-000000000003', v_o3, v_var_id, v_prod_id, 'Embroidered Gold Thread Guntiino',    'HIL-GNT-003-M', 'M', 'Royal Gold',  145.00, 1, 145.00),
    ('e1000000-0000-4000-8000-000000000004', v_o4, v_var_id, v_prod_id, 'Men''s Safari Blazer & Caftan',       'HIL-BLZ-004-L', 'L', 'Charcoal',    195.00, 1, 195.00),
    ('e1000000-0000-4000-8000-000000000005', v_o5, v_var_id, v_prod_id, 'Crimson Velvet Regal Dirac',          'HIL-DRC-005-S', 'S', 'Crimson',      95.00, 1,  95.00),
    ('e1000000-0000-4000-8000-000000000006', v_o6, v_var_id, v_prod_id, 'Somali Silk Blend Dirac & Scarf Set', 'HIL-DRC-001-S', 'S', 'Olive Gold',   85.00, 1,  85.00),
    ('e1000000-0000-4000-8000-000000000007', v_o7, v_var_id, v_prod_id, 'Handcrafted Heritage Macawis Set',    'HIL-MCW-006-M', 'M', 'Deep Indigo',  80.00, 2, 160.00),
    ('e1000000-0000-4000-8000-000000000008', v_o8, v_var_id, v_prod_id, 'Silk Chiffon Evening Shashi',         'HIL-SHS-007-F', 'Free', 'Warm Beige',110.00, 1, 110.00)
  ON CONFLICT (id) DO NOTHING;

  -- 5. Insert Payments
  INSERT INTO public.payments (
    id, order_id, payment_method, amount, currency, status, transaction_reference, payer_phone, confirmed_at
  ) VALUES
    ('f1000000-0000-4000-8000-000000000001', v_o1, 'evc_plus',        173.00, 'USD', 'paid',                      'EVC-8849201', '+252615421088', now() - interval '6 days'),
    ('f1000000-0000-4000-8000-000000000002', v_o2, 'zaad',            127.00, 'USD', 'paid',                      'ZAD-4491023', '+252634812091', now() - interval '5 days'),
    ('f1000000-0000-4000-8000-000000000003', v_o3, 'edahab',          153.00, 'USD', 'paid',                      'EDH-7712904', '+252907741230', now() - interval '3 days'),
    ('f1000000-0000-4000-8000-000000000004', v_o4, 'edahab',          203.00, 'USD', 'paid',                      'EDH-9023115', '+252907619842', now() - interval '2 days'),
    ('f1000000-0000-4000-8000-000000000005', v_o5, 'evc_plus',        105.00, 'USD', 'paid',                      'EVC-5518290', '+252615908812', now() - interval '1 day'),
    ('f1000000-0000-4000-8000-000000000006', v_o6, 'evc_plus',         90.00, 'USD', 'pending',                   NULL,          '+252615421088', NULL),
    ('f1000000-0000-4000-8000-000000000007', v_o7, 'pay_on_delivery', 167.00, 'USD', 'awaiting_delivery_payment', NULL,          '+252634812091', NULL),
    ('f1000000-0000-4000-8000-000000000008', v_o8, 'evc_plus',        113.00, 'USD', 'paid',                      'EVC-9910442', '+252907741230', now() - interval '2 hours')
  ON CONFLICT (id) DO NOTHING;

END $$;
