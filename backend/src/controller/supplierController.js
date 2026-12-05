const db = require('../config/db');

exports.list = async (req, res, next) => {
  try {
    const r = await db.query(`
      SELECT s.*, COUNT(p.id) AS product_count
      FROM suppliers s
      LEFT JOIN products p ON p.supplier_id = s.id
      GROUP BY s.id ORDER BY s.company_name ASC`);
    res.json(r.rows);
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const { company_name, contact_name, phone, email, address } = req.body;
    if (!company_name || !contact_name || !phone) {
      return res.status(400).json({ message: 'Nama perusahaan, kontak, dan telepon wajib diisi' });
    }
    const r = await db.query(
      `INSERT INTO suppliers (company_name, contact_name, phone, email, address) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [company_name, contact_name, phone, email || null, address || null]
    );
    
    await db.query(
      'INSERT INTO activity_logs (user_id, action, entity, entity_id, description) VALUES ($1,$2,$3,$4,$5)',
      [req.user.id, 'CREATE', 'supplier', r.rows[0].id, `Tambah supplier ${company_name}`]
    );
    
    res.status(201).json(r.rows[0]);
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const { company_name, contact_name, phone, email, address } = req.body;
    const r = await db.query(
      `UPDATE suppliers 
       SET company_name=$1, contact_name=$2, phone=$3, email=$4, address=$5, updated_at=NOW() 
       WHERE id=$6 RETURNING *`,
      [company_name, contact_name, phone, email || null, address || null, req.params.id]
    );
    if (!r.rows.length) return res.status(404).json({ message: 'Pemasok tidak ditemukan' });
    
    await db.query(
      'INSERT INTO activity_logs (user_id, action, entity, entity_id, description) VALUES ($1,$2,$3,$4,$5)',
      [req.user.id, 'UPDATE', 'supplier', req.params.id, `Update supplier ${company_name}`]
    );
    
    res.json(r.rows[0]);
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const r = await db.query('DELETE FROM suppliers WHERE id=$1 RETURNING *', [req.params.id]);
    if (!r.rows.length) return res.status(404).json({ message: 'Pemasok tidak ditemukan' });
    
    await db.query(
      'INSERT INTO activity_logs (user_id, action, entity, entity_id, description) VALUES ($1,$2,$3,$4,$5)',
      [req.user.id, 'DELETE', 'supplier', req.params.id, `Hapus supplier ${r.rows[0].company_name}`]
    );
    
    res.json({ message: 'Pemasok berhasil dihapus' });
  } catch (e) { next(e); }
};