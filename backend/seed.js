require('dotenv').config();
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

async function runSeed() {
  console.log("⏳ Menghubungkan ke database...");
  
  if (!process.env.DATABASE_URL) {
    console.error("❌ ERROR: DATABASE_URL tidak ditemukan di file .env!");
    process.exit(1);
  }

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log("✅ Terhubung ke database cloud.");
    
    // 1. Jalankan Migration (Buat Tabel)
    const migrationSql = fs.readFileSync(path.join(__dirname, 'database', 'migration.sql'), 'utf8');
    console.log("⏳ Membuat tabel...");
    await client.query(migrationSql);
    console.log("✅ Tabel berhasil dibuat.");

    // 2. Jalankan Seed (Isi Data Dummy)
    const seedSql = fs.readFileSync(path.join(__dirname, 'database', 'seed.sql'), 'utf8');
    console.log("⏳ Memasukkan data dummy...");
    await client.query(seedSql);
    console.log("✅ Data dummy berhasil dimasukkan!");

  } catch (err) {
    console.error("❌ Gagal:", err.message);
  } finally {
    await client.end();
    process.exit(0);
  }
}

runSeed();