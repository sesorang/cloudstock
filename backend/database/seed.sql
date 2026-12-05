-- ============================================
-- CLOUDSTOCK SEED DATA (DUMMY)
-- Password demo: semua "password123"
-- Hash bcrypt cost 10 untuk "password123":
-- $2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
-- ============================================

INSERT INTO users (username, email, password_hash, full_name, role) VALUES
('admin', 'admin@cloudstock.id', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Admin Utama', 'admin'),
('staff1', 'staff1@cloudstock.id', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Budi Santoso', 'staff'),
('staff2', 'staff2@cloudstock.id', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Siti Aminah', 'staff')
ON CONFLICT (username) DO NOTHING;

INSERT INTO categories (name, description) VALUES
('Elektronik', 'Perangkat elektronik dan aksesoris'),
('Pakaian', 'Pakaian pria, wanita, dan anak'),
('Makanan', 'Makanan kemasan dan bahan pokok'),
('Minuman', 'Minuman kemasan dan sachet'),
('Alat Tulis', 'Alat tulis kantor dan sekolah'),
('Perlengkapan Rumah', 'Peralatan dan perlengkapan rumah tangga'),
('Kesehatan', 'Produk kesehatan dan kebersihan'),
('Olahraga', 'Peralatan dan aksesoris olahraga')
ON CONFLICT (name) DO NOTHING;

INSERT INTO suppliers (company_name, contact_name, phone, email, address) VALUES
('PT Sinar Elektronik', 'Andi Wijaya', '021-5550101', 'sales@sinarelektronik.co.id', 'Jl. Mangga Dua No. 10, Jakarta'),
('CV Fashion Nusantara', 'Rina Kartika', '022-5550202', 'info@fashionnusantara.com', 'Jl. Cihampelas No. 45, Bandung'),
('PT Pangan Sejahtera', 'Hendra Gunawan', '031-5550303', 'contact@pangansejahtera.id', 'Jl. Rungkut Industri No. 8, Surabaya'),
('CV Minuman Segar', 'Dewi Lestari', '024-5550404', 'cs@minumansegar.co.id', 'Jl. Pandanaran No. 12, Semarang'),
('PT Alat Tulis Jaya', 'Agus Pratama', '021-5550505', 'sales@attjaya.com', 'Jl. Gajah Mada No. 88, Jakarta'),
('CV Rumah Nyaman', 'Lina Marlina', '0274-5550606', 'hello@rumahnyaman.id', 'Jl. Malioboro No. 21, Yogyakarta'),
('PT Sehat Selalu', 'dr. Ratna Sari', '0341-5550707', 'info@sehatselalu.co.id', 'Jl. Ijen No. 5, Malang'),
('CV Sport Center', 'Fajar Nugroho', '061-5550808', 'sales@sportcenter.id', 'Jl. Gatot Subroto No. 77, Medan'),
('PT Global Supply', 'Michael Tan', '021-5550909', 'michael@globalsupply.com', 'Jl. Sudirman No. 1, Jakarta'),
('CV Berkah Abadi', 'Ustadz Ahmad', '0251-5551010', 'berkah@berkahabadi.id', 'Jl. Pajajaran No. 33, Bogor')
ON CONFLICT DO NOTHING;

-- 30 produk (5 per kategori utama, beberapa kategori lebih)
INSERT INTO products (code, name, category_id, supplier_id, purchase_price, selling_price, stock, min_stock, unit)
SELECT * FROM (VALUES
('ELK-001', 'Laptop Lenovo IdeaPad 3', (SELECT id FROM categories WHERE name='Elektronik'), (SELECT id FROM suppliers WHERE company_name='PT Sinar Elektronik'), 6500000, 7500000, 15, 5, 'unit'),
('ELK-002', 'Mouse Wireless Logitech M170', (SELECT id FROM categories WHERE name='Elektronik'), (SELECT id FROM suppliers WHERE company_name='PT Sinar Elektronik'), 85000, 120000, 80, 10, 'pcs'),
('ELK-003', 'Keyboard Mechanical Rexus', (SELECT id FROM categories WHERE name='Elektronik'), (SELECT id FROM suppliers WHERE company_name='PT Sinar Elektronik'), 350000, 450000, 25, 5, 'pcs'),
('ELK-004', 'Headset Gaming HyperX', (SELECT id FROM categories WHERE name='Elektronik'), (SELECT id FROM suppliers WHERE company_name='PT Sinar Elektronik'), 750000, 950000, 8, 10, 'pcs'),
('ELK-005', 'Flashdisk SanDisk 32GB', (SELECT id FROM categories WHERE name='Elektronik'), (SELECT id FROM suppliers WHERE company_name='PT Global Supply'), 65000, 95000, 120, 20, 'pcs'),
('PKN-001', 'Kemeja Formal Pria', (SELECT id FROM categories WHERE name='Pakaian'), (SELECT id FROM suppliers WHERE company_name='CV Fashion Nusantara'), 120000, 180000, 45, 10, 'pcs'),
('PKN-002', 'Kaos Polos Cotton Combed', (SELECT id FROM categories WHERE name='Pakaian'), (SELECT id FROM suppliers WHERE company_name='CV Fashion Nusantara'), 45000, 75000, 200, 30, 'pcs'),
('PKN-003', 'Celana Jeans Levi', (SELECT id FROM categories WHERE name='Pakaian'), (SELECT id FROM suppliers WHERE company_name='CV Fashion Nusantara'), 250000, 400000, 30, 8, 'pcs'),
('PKN-004', 'Jaket Hoodie', (SELECT id FROM categories WHERE name='Pakaian'), (SELECT id FROM suppliers WHERE company_name='CV Fashion Nusantara'), 180000, 280000, 4, 10, 'pcs'),
('PKN-005', 'Dress Wanita Casual', (SELECT id FROM categories WHERE name='Pakaian'), (SELECT id FROM suppliers WHERE company_name='CV Fashion Nusantara'), 130000, 210000, 22, 5, 'pcs'),
('MKN-001', 'Beras Premium 5kg', (SELECT id FROM categories WHERE name='Makanan'), (SELECT id FROM suppliers WHERE company_name='PT Pangan Sejahtera'), 65000, 78000, 150, 30, 'sak'),
('MKN-002', 'Minyak Goreng 2L', (SELECT id FROM categories WHERE name='Makanan'), (SELECT id FROM suppliers WHERE company_name='PT Pangan Sejahtera'), 32000, 39000, 200, 40, 'botol'),
('MKN-003', 'Mie Instan Goreng', (SELECT id FROM categories WHERE name='Makanan'), (SELECT id FROM suppliers WHERE company_name='PT Pangan Sejahtera'), 2500, 3500, 500, 100, 'pcs'),
('MKN-004', 'Gula Pasir 1kg', (SELECT id FROM categories WHERE name='Makanan'), (SELECT id FROM suppliers WHERE company_name='PT Pangan Sejahtera'), 14000, 17000, 180, 40, 'pack'),
('MKN-005', 'Telur Ayam 1kg', (SELECT id FROM categories WHERE name='Makanan'), (SELECT id FROM suppliers WHERE company_name='PT Pangan Sejahtera'), 25000, 30000, 60, 20, 'kg'),
('MNM-001', 'Aqua Botol 600ml', (SELECT id FROM categories WHERE name='Minuman'), (SELECT id FROM suppliers WHERE company_name='CV Minuman Segar'), 2000, 3000, 500, 100, 'botol'),
('MNM-002', 'Teh Botol Sosro', (SELECT id FROM categories WHERE name='Minuman'), (SELECT id FROM suppliers WHERE company_name='CV Minuman Segar'), 3500, 5000, 300, 60, 'botol'),
('MNM-003', 'Kopi Sachet Kapal Api', (SELECT id FROM categories WHERE name='Minuman'), (SELECT id FROM suppliers WHERE company_name='CV Minuman Segar'), 1200, 2000, 400, 80, 'sachet'),
('MNM-004', 'Susu UHT Indomilk', (SELECT id FROM categories WHERE name='Minuman'), (SELECT id FROM suppliers WHERE company_name='CV Minuman Segar'), 5000, 7000, 150, 30, 'kotak'),
('MNM-005', 'Jus Buah Kemasan', (SELECT id FROM categories WHERE name='Minuman'), (SELECT id FROM suppliers WHERE company_name='CV Minuman Segar'), 6000, 9000, 18, 20, 'botol'),
('ATK-001', 'Pulpen Pilot Hitam', (SELECT id FROM categories WHERE name='Alat Tulis'), (SELECT id FROM suppliers WHERE company_name='PT Alat Tulis Jaya'), 2500, 4000, 300, 50, 'pcs'),
('ATK-002', 'Buku Tulis Sinar Dunia', (SELECT id FROM categories WHERE name='Alat Tulis'), (SELECT id FROM suppliers WHERE company_name='PT Alat Tulis Jaya'), 4000, 6000, 250, 50, 'buku'),
('ATK-003', 'Pensil 2B Faber Castell', (SELECT id FROM categories WHERE name='Alat Tulis'), (SELECT id FROM suppliers WHERE company_name='PT Alat Tulis Jaya'), 3000, 5000, 180, 40, 'pcs'),
('ATK-004', 'Penghapus Joyko', (SELECT id FROM categories WHERE name='Alat Tulis'), (SELECT id FROM suppliers WHERE company_name='PT Alat Tulis Jaya'), 1500, 2500, 90, 20, 'pcs'),
('ATK-005', 'Penggaris 30cm', (SELECT id FROM categories WHERE name='Alat Tulis'), (SELECT id FROM suppliers WHERE company_name='PT Alat Tulis Jaya'), 2500, 4500, 12, 15, 'pcs'),
('PRT-001', 'Sapu Ijuk', (SELECT id FROM categories WHERE name='Perlengkapan Rumah'), (SELECT id FROM suppliers WHERE company_name='CV Rumah Nyaman'), 15000, 25000, 40, 10, 'pcs'),
('PRT-002', 'Ember Plastik 20L', (SELECT id FROM categories WHERE name='Perlengkapan Rumah'), (SELECT id FROM suppliers WHERE company_name='CV Rumah Nyaman'), 22000, 35000, 35, 8, 'pcs'),
('KSH-001', 'Masker Medis 50pcs', (SELECT id FROM categories WHERE name='Kesehatan'), (SELECT id FROM suppliers WHERE company_name='PT Sehat Selalu'), 25000, 40000, 100, 20, 'box'),
('KSH-002', 'Hand Sanitizer 500ml', (SELECT id FROM categories WHERE name='Kesehatan'), (SELECT id FROM suppliers WHERE company_name='PT Sehat Selalu'), 30000, 50000, 3, 10, 'botol'),
('OLR-001', 'Bola Sepak Adidas', (SELECT id FROM categories WHERE name='Olahraga'), (SELECT id FROM suppliers WHERE company_name='CV Sport Center'), 150000, 250000, 18, 5, 'pcs')
) AS v(code, name, category_id, supplier_id, purchase_price, selling_price, stock, min_stock, unit)
ON CONFLICT (code) DO NOTHING;

-- 20 transaksi barang masuk
DO $$
DECLARE
    p RECORD;
    i INT := 1;
    d DATE;
    qty INT;
BEGIN
    FOR p IN SELECT id, supplier_id FROM products ORDER BY code LIMIT 20 LOOP
        d := CURRENT_DATE - ((20 - i) * 3);
        qty := 5 + (i * 2);
        INSERT INTO stock_in (product_id, supplier_id, quantity, transaction_date, note, user_id)
        VALUES (p.id, p.supplier_id, qty, d, 'Restock rutin #' || i,
                (SELECT id FROM users WHERE username='admin'));
        i := i + 1;
    END LOOP;
END $$;

-- 20 transaksi barang keluar
DO $$
DECLARE
    p RECORD;
    i INT := 1;
    d DATE;
    qty INT;
BEGIN
    FOR p IN SELECT id FROM products ORDER BY code LIMIT 20 LOOP
        d := CURRENT_DATE - ((20 - i) * 2);
        qty := 1 + (i % 5);
        INSERT INTO stock_out (product_id, quantity, transaction_date, note, user_id)
        VALUES (p.id, qty, d, 'Penjualan #' || i,
                (SELECT id FROM users WHERE username='staff1'));
        i := i + 1;
    END LOOP;
END $$;

-- 15 activity logs
INSERT INTO activity_logs (user_id, action, entity, description, created_at)
SELECT (SELECT id FROM users WHERE username=u), a, e, d, NOW() - (n || ' hours')::INTERVAL
FROM (VALUES
('admin','LOGIN','auth','Admin login ke sistem',1),
('admin','CREATE','product','Menambahkan produk ELK-001',2),
('staff1','CREATE','stock_in','Transaksi barang masuk 7 unit',3),
('staff1','CREATE','stock_out','Transaksi barang keluar 3 unit',4),
('admin','UPDATE','product','Update harga produk PKN-001',5),
('staff2','LOGIN','auth','Staff login ke sistem',6),
('admin','CREATE','supplier','Menambahkan supplier baru',7),
('staff1','UPDATE','stock_out','Koreksi transaksi keluar',8),
('admin','DELETE','category','Hapus kategori lama',9),
('staff2','CREATE','stock_in','Transaksi barang masuk 10 unit',10),
('admin','CREATE','user','Menambahkan user baru',11),
('staff1','LOGIN','auth','Staff login ke sistem',12),
('admin','UPDATE','product','Update stok minimum',13),
('staff2','CREATE','stock_out','Transaksi barang keluar 2 unit',14),
('admin','LOGOUT','auth','Admin logout',15)
) AS t(u, a, e, d, n);