const db = require('../config/db');

exports.list = async (req, res, next) => {
  try {
    const { search = '', category, status, page = 1, limit = 10 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let where = 'WHERE 1=1';
    const params = [];
    if (search) {
      params.push(`%${search}%`);
      where += ` AND (p.name ILIKE $${params.length} OR p.code ILIKE $${params.length})`;
    }
    if (category) {
      params.push(category);
      where += ` AND p.category_id = $${params.length}`;
    }
    if (status === 'low') where += ' AND p.stock <= p.min_stock AND p.stock > 0';
    if (status === 'out') where += ' AND p.stock = 0';
    if (status === 'ok') where += ' AND p.stock > p.min_stock';

    const countQ = `SELECT COUNT(*) FROM products p ${where}`;
    const countR = await db.query(countQ, params);

    params.push(Number(limit), offset);
    const dataQ = `
      SELECT p.*, c.name AS category_name, s.company_name AS supplier_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN suppliers s ON p.supplier_id = s.id
      ${where}
      ORDER BY p.created_at DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `;
    const r = await db.query(dataQ, params);

    res.json({
      data: r.rows,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: Number(countR.rows[0].count),
        totalPages: Math.ceil(Number(countR.rows[0].count) / Number(limit)),
      },
    });
  } catch (e) { next(e); }
};

exports.getOne = async (req, res, next) => {
  try {
    const r = await db.query('SELECT * FROM products WHERE id=$1', [req.params.id]);
    if (!r.rows.length) return res.status(404).json({ message: 'Produk tidak ditemukan' });
    res.json(r.rows[0]);
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const { code, name, category_id, supplier_id, purchase_price,
      selling_price, stock, min_stock, unit } = req.body;
    if (!code || !name) return res.status(400).json({ message: 'Kode & nama wajib diisi' });

    const r = await db.query(`
      INSERT INTO products (code, name, category_id, supplier_id, purchase_price,
        selling_price, stock, min_stock, unit)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [code, name, category_id || null, supplier_id || null,
       purchase_price || 0, selling_price || 0, stock || 0, min_stock || 5, unit || 'pcs']
    );
    await db.query(
      'INSERT INTO activity_logs (user_id, action, entity, entity_id, description) VALUES ($1,$2,$3,$4,$5)',
      [req.user.id, 'CREATE', 'product', r.rows[0].id, `Tambah produk ${name}`]
    );
    res.status(201).json(r.rows[0]);
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const { code, name, category_id, supplier_id, purchase_price,
      selling_price, stock, min_stock, unit } = req.body;
    const r = await db.query(`
      UPDATE products SET code=$1, name=$2, category_id=$3, supplier_id=$4,
        purchase_price=$5, selling_price=$6, stock=$7, min_stock=$8, unit=$9,
        updated_at=NOW()
      WHERE id=$10 RETURNING *`,
      [code, name, category_id || null, supplier_id || null,
       purchase_price || 0, selling_price || 0, stock || 0, min_stock || 5, unit || 'pcs',
       req.params.id]
    );
    if (!r.rows.length) return res.status(404).json({ message: 'Produk tidak ditemukan' });
    await db.query(
      'INSERT INTO activity_logs (user_id, action, entity, entity_id, description) VALUES ($1,$2,$3,$4,$5)',
      [req.user.id, 'UPDATE', 'product', req.params.id, `Update produk ${name}`]
    );
    res.json(r.rows[0]);
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const r = await db.query('DELETE FROM products WHERE id=$1 RETURNING *', [req.params.id]);
    if (!r.rows.length) return res.status(404).json({ message: 'Produk tidak ditemukan' });
    await db.query(
      'INSERT INTO activity_logs (user_id, action, entity, entity_id, description) VALUES ($1,$2,$3,$4,$5)',
      [req.user.id, 'DELETE', 'product', req.params.id, `Hapus produk ${r.rows[0].name}`]
    );
    res.json({ message: 'Produk berhasil dihapus' });
  } catch (e) { next(e); }
};