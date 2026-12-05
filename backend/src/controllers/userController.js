const bcrypt = require('bcryptjs');
const db = require('../config/db');

exports.list = async (req, res, next) => {
  try {
    const r = await db.query('SELECT id, username, email, full_name, role, is_active, created_at FROM users ORDER BY created_at DESC');
    res.json(r.rows);
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const { username, email, password, full_name, role } = req.body;
    if (!username || !email || !password || !full_name || !role) {
      return res.status(400).json({ message: 'Semua field wajib diisi' });
    }
    const hash = await bcrypt.hash(password, 10);
    const r = await db.query(
      `INSERT INTO users (username, email, password_hash, full_name, role) 
       VALUES ($1, $2, $3, $4, $5) RETURNING id, username, email, full_name, role`,
      [username, email, hash, full_name, role]
    );
    res.status(201).json(r.rows[0]);
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const { username, email, full_name, role, is_active, password } = req.body;
    
    // Jika password diisi, lakukan hash ulang
    if (password && password.trim() !== '') {
      const hash = await bcrypt.hash(password, 10);
      await db.query(
        'UPDATE users SET username=$1, email=$2, full_name=$3, role=$4, is_active=$5, password_hash=$6, updated_at=NOW() WHERE id=$7',
        [username, email, full_name, role, is_active, hash, req.params.id]
      );
    } else {
      await db.query(
        'UPDATE users SET username=$1, email=$2, full_name=$3, role=$4, is_active=$5, updated_at=NOW() WHERE id=$6',
        [username, email, full_name, role, is_active, req.params.id]
      );
    }
    res.json({ message: 'User berhasil diupdate' });
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    await db.query('DELETE FROM users WHERE id=$1', [req.params.id]);
    res.json({ message: 'User berhasil dihapus' });
  } catch (e) { next(e); }
};