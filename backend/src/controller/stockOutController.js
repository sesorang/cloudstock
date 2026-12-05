const db = require('../config/db');

// GET semua riwayat barang keluar
exports.list = async (req, res, next) => {
  try {
    const r = await db.query(`
      SELECT so.*, p.name AS product_name, p.code AS product_code, u.full_name AS user_name
      FROM stock_out so
      JOIN products p ON so.product_id = p.id
      LEFT JOIN users u ON so.user_id = u.id
      ORDER BY so.transaction_date DESC, so.created_at DESC
    `);
    res.json(r.rows);
  } catch (e) { next(e); }
};

// POST tambah barang keluar (Otomatis kurangi stok)
exports.create = async (req, res, next) => {
  const client = await db.pool.connect();
  try {
    const { product_id, quantity, transaction_date, note } = req.body;
    const qty = Number(quantity);

    if (!product_id || !qty || qty <= 0) {
      return res.status(400).json({ message: 'Produk dan jumlah (lebih dari 0) wajib diisi' });
    }

    await client.query('BEGIN');

    // 1. Cek stok saat ini (Gunakan FOR UPDATE agar aman dari bentrok/bentrok bersamaan)
    const prodRes = await client.query('SELECT stock, name FROM products WHERE id = $1 FOR UPDATE', [product_id]);
    if (prodRes.rows.length === 0) throw new Error('Produk tidak ditemukan');
    
    const currentStock = prodRes.rows[0].stock;
    if (currentStock < qty) {
      throw new Error(`Stok tidak mencukupi! Sisa stok ${prodRes.rows[0].name}: ${currentStock}`);
    }

    // 2. Simpan transaksi barang keluar
    const insertQuery = `
      INSERT INTO stock_out (product_id, quantity, transaction_date, note, user_id)
      VALUES ($1, $2, $3, $4, $5) RETURNING *`;
    const result = await client.query(insertQuery, [
      product_id, qty, transaction_date || new Date(), note || null, req.user.id
    ]);

    // 3. Kurangi stok di tabel produk
    await client.query(
      'UPDATE products SET stock = stock - $1, updated_at = NOW() WHERE id = $2',
      [qty, product_id]
    );

    // 4. Catat log
    await client.query(
      'INSERT INTO activity_logs (user_id, action, entity, entity_id, description) VALUES ($1,$2,$3,$4,$5)',
      [req.user.id, 'CREATE', 'stock_out', result.rows[0].id, `Barang keluar: ${qty} unit`]
    );

    await client.query('COMMIT');
    res.status(201).json(result.rows[0]);
  } catch (e) {
    await client.query('ROLLBACK');
    // Jika error karena stok kurang, kirim status 400 (Bad Request)
    if (e.message.includes('Stok tidak mencukupi') || e.message.includes('Produk tidak ditemukan')) {
      return res.status(400).json({ message: e.message });
    }
    next(e);
  } finally {
    client.release();
  }
};