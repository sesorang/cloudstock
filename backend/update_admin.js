require('dotenv').config();
const { Client } = require('pg');
const bcrypt = require('bcryptjs');

async function updateAdmin() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log("✅ Terhubung ke database...");

    // Buat hash password baru untuk "password123"
    const newHash = await bcrypt.hash('password123', 10);

    // Update password admin di database
    const res = await client.query(
      "UPDATE users SET password_hash = $1 WHERE username = 'admin' RETURNING *",
      [newHash]
    );

    if (res.rowCount > 0) {
      console.log("✅ Password admin berhasil diperbarui menjadi: password123");
    } else {
      // Jika admin belum ada, kita buat baru
      await client.query(
        "INSERT INTO users (username, email, password_hash, full_name, role) VALUES ('admin', 'admin@cloudstock.id', $1, 'Admin Utama', 'admin')",
        [newHash]
      );
      console.log("✅ Akun admin baru berhasil dibuat dengan password: password123");
    }

  } catch (err) {
    console.error("❌ Gagal:", err.message);
  } finally {
    await client.end();
    process.exit(0);
  }
}

updateAdmin();