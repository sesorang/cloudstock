const db = require('../config/db');

// GET semua riwayat barang masuk
exports.list = async (req, res, next) => {
  try {
    const r = await db.query(`
      SELECT si.*, p.name AS product_name, p.code AS product_code, s.company_name AS supplier_name, u.full_name AS user_name
      FROM stock_in si
      JOIN products p ON si.product_id = p.id
      LEFT JOIN suppliers s ON si.supplier_id = s.id
      LEFT JOIN users u ON si.user_id = u.id
      ORDER BY si.transaction_date DESC, si.created_at DESC
    `);
    res.json(r.rows);
  } catch (e) { next(e); }
};

// POST tambah barang masuk (Otomatis nambah stok)
exports.create = async (req, res, next) => {
  const client = await db.pool.connect();
  try {
    const { product_id, supplier_id, quantity, transaction_date, note } = req.body;
    const qty = Number(quantity);

    if (!product_id || !qty || qty <= 0) {
      return res.status(400).json({ message: 'Produk dan jumlah (lebih dari 0) wajib diisi' });
    }

    await client.query('BEGIN'); // Mulai transaksi database

    // 1. Simpan transaksi barang masuk
    const insertQuery = `
      INSERT INTO stock_in (product_id, supplier_id, quantity, transaction_date, note, user_id)
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`;
    const result = await client.query(insertQuery, [
      product_id, supplier_id || null, qty, transaction_date || new Date(), note || null, req.user.id
    ]);

    // 2. Update stok di tabel produk
    await client.query(
      'UPDATE products SET stock = stock + $1, updated_at = NOW() WHERE id = $2',
      [qty, product_id]
    );

    // 3. Catat ke log aktivitas
    await client.query(
      'INSERT INTO activity_logs (user_id, action, entity, entity_id, description) VALUES ($1,$2,$3,$4,$5)',
      [req.user.id, 'CREATE', 'stock_in', result.rows[0].id, `Barang masuk: ${qty} unit`]
    );

    await client.query('COMMIT'); // Simpan permanen jika tidak ada error
    res.status(201).json(result.rows[0]);
  } catch (e) {
    await client.query('ROLLBACK'); // Batalkan semua jika ada error
    next(e);
  } finally {
    client.release(); // Kembalikan koneksi ke pool
  }
};