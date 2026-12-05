const db = require('../config/db');

exports.list = async (req, res, next) => {
  try {
    const r = await db.query(`
      SELECT c.*, COUNT(p.id) AS product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      GROUP BY c.id ORDER BY c.name ASC`);
    res.json(r.rows);
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: 'Nama kategori wajib diisi' });
    const r = await db.query(
      'INSERT INTO categories (name, description) VALUES ($1,$2) RETURNING *',
      [name, description || null]
    );
    res.status(201).json(r.rows[0]);
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const r = await db.query(
      'UPDATE categories SET name=$1, description=$2, updated_at=NOW() WHERE id=$3 RETURNING *',
      [name, description || null, req.params.id]
    );
    if (!r.rows.length) return res.status(404).json({ message: 'Kategori tidak ditemukan' });
    res.json(r.rows[0]);
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const r = await db.query('DELETE FROM categories WHERE id=$1 RETURNING *', [req.params.id]);
    if (!r.rows.length) return res.status(404).json({ message: 'Kategori tidak ditemukan' });
    res.json({ message: 'Kategori berhasil dihapus' });
  } catch (e) { next(e); }
};