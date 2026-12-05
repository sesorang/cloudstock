const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: 'Username dan password wajib diisi' });
    }
    const result = await db.query(
      'SELECT * FROM users WHERE username = $1 AND is_active = TRUE',
      [username]
    );
    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Username atau password salah' });
    }
    const user = result.rows[0];
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ message: 'Username atau password salah' });

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, full_name: user.full_name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    await db.query(
      'INSERT INTO activity_logs (user_id, action, entity, description) VALUES ($1,$2,$3,$4)',
      [user.id, 'LOGIN', 'auth', `${user.username} login`]
    );

    res.json({
      token,
      user: {
        id: user.id, username: user.username, email: user.email,
        full_name: user.full_name, role: user.role
      },
    });
  } catch (e) { next(e); }
};

exports.me = async (req, res, next) => {
  try {
    const r = await db.query(
      'SELECT id, username, email, full_name, role FROM users WHERE id = $1',
      [req.user.id]
    );
    res.json(r.rows[0]);
  } catch (e) { next(e); }
};

exports.logout = async (req, res, next) => {
  try {
    await db.query(
      'INSERT INTO activity_logs (user_id, action, entity, description) VALUES ($1,$2,$3,$4)',
      [req.user.id, 'LOGOUT', 'auth', `${req.user.username} logout`]
    );
    res.json({ message: 'Logout berhasil' });
  } catch (e) { next(e); }
};

// ==========================================
// FITUR REGISTER BARU
// ==========================================
exports.register = async (req, res, next) => {
  try {
    const { username, email, password, full_name } = req.body;
    
    if (!username || !email || !password || !full_name) {
      return res.status(400).json({ message: 'Semua kolom wajib diisi' });
    }

    // Cek apakah username/email sudah ada
    const checkUser = await db.query('SELECT * FROM users WHERE username = $1 OR email = $2', [username, email]);
    if (checkUser.rows.length > 0) {
      return res.status(400).json({ message: 'Username atau Email sudah terdaftar' });
    }

    const hash = await bcrypt.hash(password, 10);
    
    // Daftar sebagai 'staff' secara default
    const r = await db.query(
      `INSERT INTO users (username, email, password_hash, full_name, role) 
       VALUES ($1, $2, $3, $4, 'staff') RETURNING id, username, email, full_name, role`,
      [username, email, hash, full_name]
    );
    
    res.status(201).json({ message: 'Registrasi berhasil', user: r.rows[0] });
  } catch (e) { next(e); }
};